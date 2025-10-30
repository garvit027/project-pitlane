import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion'; // Added motion
import { ethers } from 'ethers'; // Added ethers import
import { useAuth } from '../context/AuthContext'; // Correct path to the context hook
// Assuming web3Service exists and has the required methods
import * as web3Service from '../services/web3Service';
import socketService from '../services/socketService';
// Import placeholder components (we'll create them next)
import ProtectionDashboard from './ProtectionDashboard';
import SimulationResults from './SimulationResults';
import './SecureTicketPurchase.css'; // Import CSS

// Page transition variants (Simple fade)
const pageVariants = {
  initial: { opacity: 0 },
  in: { opacity: 1, transition: { duration: 0.5 } },
  out: { opacity: 0, transition: { duration: 0.3 } }
};


function SecureTicketPurchase() {
  const { user } = useAuth();
  const [step, setStep] = useState('checking'); // checking, select, practice, express, complete
  const [loading, setLoading] = useState(false); // General loading state for async operations
  const [status, setStatus] = useState(''); // User-facing status messages
  const [selectedTicket, setSelectedTicket] = useState(null); // Which ticket type is being purchased
  const [flashbotsStatus, setFlashbotsStatus] = useState(null); // Result of backend health check
  const [tenderlyStatus, setTenderlyStatus] = useState(null); // Result of backend health check
  const [protectionActive, setProtectionActive] = useState(false); // Overall protection status
  const [recentAlerts, setRecentAlerts] = useState([]); // Bot alerts from socket
  const [simulationResults, setSimulationResults] = useState(null); // Results from Tenderly

  // --- Effects ---
  useEffect(() => {
    checkSystemStatus();
    setupSocketListeners();

    // Cleanup listeners on unmount
    return () => {
      socketService.off('botAlert');
      socketService.off('protectionUpdate');
      // Consider disconnecting socket if not needed elsewhere
      // socketService.disconnect();
    };
  }, []); // Run only on component mount

  // --- Socket Setup ---
  const setupSocketListeners = () => {
     // Ensure connection (idempotent if already connected)
    if (!socketService.getConnectionStatus()) {
        socketService.connect();
    }

    socketService.on('botAlert', (alert) => {
       console.log("Bot Alert Received:", alert);
       // Add alert to the beginning of the array, limit to 10
      setRecentAlerts(prev => [alert, ...prev.slice(0, 9)]);
    });

    socketService.on('protectionUpdate', (update) => {
        // Assuming update = { status: 'connected'/'disconnected', service: 'mempool'/'flashbots'/etc. }
      console.log("Protection Update:", update);
       // For simplicity, consider any 'connected' update as activating general protection
       // More complex logic could track individual services
      if (update.status === 'connected') {
        setProtectionActive(true);
      }
      // Could potentially set protectionActive based on combined status
    });

    // Initial connection status
    setProtectionActive(socketService.getConnectionStatus());
     socketService.on('connect', () => setProtectionActive(true));
     socketService.on('disconnect', () => setProtectionActive(false));
  };

  // --- System Status Check ---
  const checkSystemStatus = async () => {
    setStatus('Checking anti-bot protection system...');
    setLoading(true); // Indicate loading during checks
    try {
        // Assuming web3Service has these check functions calling backend /health endpoints
      const [flashbots, tenderly] = await Promise.all([
        web3Service.checkFlashbotsStatus(), // e.g., calls GET /health/flashbots
        web3Service.checkTenderlyStatus()   // e.g., calls GET /health/tenderly
      ]);

      setFlashbotsStatus(flashbots);
      setTenderlyStatus(tenderly);

      // Determine overall protection status based on checks
      // Requires Flashbots & Tenderly backend services to be OK
      const overallProtection = flashbots?.ok && tenderly?.ok;
      setProtectionActive(overallProtection); // Set based on backend checks initially

      if (overallProtection) {
        setStatus('✅ Anti-bot protection systems online');
      } else {
        let errorMsg = '⚠️ Some protection features unavailable: ';
        if (!flashbots?.ok) errorMsg += 'Flashbots Relay ';
        if (!tenderly?.ok) errorMsg += 'Tenderly Simulation';
        setStatus(errorMsg.trim());
      }

      setStep('select'); // Move to ticket selection

    } catch (error) {
        console.error("System status check failed:", error);
        setStatus("❌ Error checking protection status. Purchase may be unprotected.");
        setProtectionActive(false); // Assume inactive on error
        setStep('select'); // Still allow selection, but maybe show warning
    } finally {
        setLoading(false);
    }
  };

  // Callback for web3Service to update UI during purchase
  const handleStatusUpdate = (newStatus) => {
    console.log("Purchase Update:", newStatus);
    setStatus(newStatus);
    // Update step based on status messages from purchaseTicketSecure
    if (newStatus.toLowerCase().includes('simulating') || newStatus.toLowerCase().includes('tenderly')) {
        setStep('practice');
    } else if (newStatus.toLowerCase().includes('flashbots') || newStatus.toLowerCase().includes('relay') || newStatus.toLowerCase().includes('express')) {
        setStep('express');
    } else if (newStatus.toLowerCase().includes('success') || newStatus.toLowerCase().includes('complete')) {
        setStep('complete');
    } else if (newStatus.toLowerCase().includes('fail')) {
        setStep('select'); // Go back to select on failure
    }
  };

  // --- Ticket Purchase Logic ---
  const purchaseTicket = async (ticket) => {
    if (!user?.walletAddress) {
      alert('Please connect your wallet first.');
      // navigate('/login'); // Optionally redirect to login
      return;
    }
     if (!protectionActive) {
         // Maybe allow purchase but show strong warning?
         if (!window.confirm("⚠️ Anti-bot protection is limited. Proceed with unprotected purchase?")) {
             return;
         }
         setStatus("Proceeding with limited protection...");
     }


    setLoading(true);
    setSelectedTicket(ticket);
    setSimulationResults(null);
    setError(null); // Clear previous errors
    setStep('practice'); // Start at practice step
    handleStatusUpdate('Initializing secure purchase...');

    try {
      // 1. Prepare Transaction Data (using ethers v5 utils)
      const purchaseData = generateTicketPurchaseData(ticket.id); // Get encoded function data
      const valueToSend = ethers.utils.parseEther(ticket.price.toString()); // Convert price to Wei

      // 2. Call the secure purchase function in web3Service
      // This service function needs to handle:
      //    - Getting provider/signer
      //    - Potentially building the full tx object (gas estimate?)
      //    - Calling backend /api/simulate-tx with tx data
      //    - Asking user to SIGN the transaction
      //    - Calling backend /api/express-lane with SIGNED tx
      //    - Returning simulation results and final status
      const result = await web3Service.purchaseTicketSecure(
        {
          to: import.meta.env.VITE_TICKET_CONTRACT_ADDRESS, // Get contract address from .env
          data: purchaseData,
          value: valueToSend,
          from: user.walletAddress, // Pass user's address
          ticketId: ticket.id // Pass ticket ID if needed by backend/service
        },
        handleStatusUpdate // Pass callback for status updates
      );

      // 3. Process Result
      if (result.simulation) {
        setSimulationResults(result.simulation);
      }

      if (result.success) {
        handleStatusUpdate(`✅ Ticket ${ticket.type} (ID: ${ticket.id}) secured via Express Lane!`);
        setStep('complete');
         // TODO: Optionally trigger a refresh of user tickets (e.g., call loadUserData from UserProfile context)
      } else {
          // Error handled in catch block, but double-check if service returns success: false
         throw new Error(result.message || "Purchase failed after simulation/relay.");
      }

    } catch (error) {
      console.error('Purchase failed:', error);
      setError(`Purchase failed: ${error.message}`); // Set error state
      handleStatusUpdate(`❌ Purchase failed: ${error.message}`);
      setStep('select'); // Go back to selection on error
    } finally {
      setLoading(false);
    }
  };

  // --- Helper to Encode Transaction Data (ethers v5) ---
  const generateTicketPurchaseData = (ticketId) => {
    // ABI fragment for the function we want to call
    const abi = ["function purchaseTicket(uint256 ticketId) public payable"];
    const iface = new ethers.utils.Interface(abi);
    // Encode the function call with the ticketId argument
    return iface.encodeFunctionData("purchaseTicket", [ticketId]);
  };

  // --- Mock Ticket Data (Keep as is) ---
  const tickets = [ /* ... ticket data ... */ ];

  // --- Render Logic ---

  // Initial System Check UI
  if (step === 'checking') {
    return (
       <motion.div className="system-check full-page-center" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
        <div className="checking-animation">
          <div className="protection-spinner"></div>
          <h3>Initializing Anti-Bot Protection</h3>
          <p>{status}</p>
          <div className="system-checks">
            <div className={`check ${tenderlyStatus === null ? 'pending' : (tenderlyStatus?.ok ? 'passed' : 'failed')}`}>
              <span className="icon">{tenderlyStatus === null ? '⏳' : (tenderlyStatus?.ok ? '✅' : '❌')}</span> Tenderly Simulation
            </div>
            <div className={`check ${flashbotsStatus === null ? 'pending' : (flashbotsStatus?.ok ? 'passed' : 'failed')}`}>
               <span className="icon">{flashbotsStatus === null ? '⏳' : (flashbotsStatus?.ok ? '✅' : '❌')}</span> Flashbots Relay
            </div>
            <div className={`check ${!socketService.getConnectionStatus() ? 'pending' : 'passed'}`}>
               <span className="icon">{!socketService.getConnectionStatus() ? '⏳' : '✅'}</span> Mempool Scanner Feed
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // Main Purchase UI
  return (
    <motion.div
       className="secure-ticket-purchase"
       variants={pageVariants}
       initial="initial"
       animate="in"
       exit="out"
    >
       {/* Protection Dashboard (always visible) */}
      <ProtectionDashboard
        alerts={recentAlerts}
        isActive={protectionActive}
        flashbotsStatus={flashbotsStatus}
        tenderlyStatus={tenderlyStatus}
      />

      <div className="purchase-flow-content">
          <div className="protection-header">
            <h2>🎫 Secure Ticket Purchase</h2>
            <div className="protection-badges">
              <span className={`badge tenderly ${tenderlyStatus?.ok ? 'ok' : 'error'}`}>🔍 Tenderly</span>
              <span className={`badge flashbots ${flashbotsStatus?.ok ? 'ok' : 'error'}`}>⚡ Flashbots</span>
              <span className={`badge mempool ${socketService.getConnectionStatus() ? 'ok' : 'error'}`}>👁️ Mempool</span>
              <span className="badge anti-bot">🤖 Anti-Bot</span>
            </div>

            <div className="live-protection-status">
              {protectionActive ? (
                <div className="protection-active">
                  <span className="pulse-dot"></span>
                  LIVE PROTECTION ACTIVE
                </div>
              ) : (
                <div className="protection-limited">
                  ⚠️ PROTECTION LIMITED - Proceed with caution
                </div>
              )}
            </div>
             {/* Display general status/error messages */}
             {status && !status.startsWith('✅') && !status.startsWith('❌') && <p className="general-status">{status}</p>}
             {error && <p className="general-error">{error}</p>}
          </div>


          {/* Step 1: Ticket Selection */}
          <AnimatePresence mode="wait">
              {step === 'select' && (
                <motion.div
                    key="select"
                    className="ticket-selection"
                    initial={{ opacity: 0, x: 50}} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50}} transition={{duration: 0.3}}
                >
                  <h3>Select Your Ticket</h3>
                  <p className="security-info">
                    Purchases are protected against front-running and sandwich attacks using transaction simulation and private relays.
                  </p>

                  <div className="ticket-grid">
                    {tickets.map(ticket => (
                      <motion.div
                          key={ticket.id}
                          className="ticket-card"
                          whileHover={{ y: -5 }}
                       >
                        <div className="ticket-header">
                          <h4>{ticket.type}</h4>
                          <div className="protection-level">{ticket.protection}</div>
                        </div>
                        <div className="price">{ticket.price} ETH</div>
                        <div className="ticket-features">
                          {ticket.features.map((feature, index) => (
                            <div key={index} className="feature">
                              <span className="feature-icon">
                                {feature.toLowerCase().includes('simulation') ? '🔍' :
                                 feature.toLowerCase().includes('flashbots') || feature.toLowerCase().includes('relay') ? '⚡' :
                                 feature.toLowerCase().includes('monitoring') ? '👁️' : '🛡️'}
                              </span>
                              {feature}
                            </div>
                          ))}
                        </div>
                        <motion.button
                          onClick={() => purchaseTicket(ticket)}
                          disabled={loading} // Only disable based on general loading state
                          className={`purchase-btn ${loading ? 'disabled' : ''}`}
                          whileTap={{ scale: 0.95 }}
                        >
                          {loading && selectedTicket?.id === ticket.id ? 'Processing...' : 'Secure Purchase'}
                        </motion.button>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 2: Practice Lap (Simulation) */}
              {step === 'practice' && (
                 <motion.div
                    key="practice"
                    className="practice-lap purchase-step"
                    initial={{ opacity: 0, x: 50}} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50}} transition={{duration: 0.3}}
                 >
                   {/* Step Indicator */}
                    <div className="step-indicator">
                        <div className="step active"><span>1</span> Practice Lap</div>
                        <div className="step-arrow">→</div>
                        <div className="step"><span>2</span> Express Lane</div>
                         <div className="step-arrow">→</div>
                        <div className="step"><span>3</span> Complete</div>
                    </div>
                    {/* Simulation Status */}
                    <div className="simulation-status">
                        <div className="tenderly-animation">
                        <div className="simulation-icon">🔍</div>
                        <div className="scan-beam"></div>
                        </div>
                        <h3>Running Tenderly Simulation</h3>
                        <p>Verifying transaction safety before signing...</p>
                        <div className="status-message">{status}</div>
                        {/* More detailed steps could be shown here based on handleStatusUpdate */}
                    </div>
                 </motion.div>
              )}

              {/* Step 3: Express Lane (Flashbots) */}
              {step === 'express' && (
                 <motion.div
                    key="express"
                    className="express-lane purchase-step"
                    initial={{ opacity: 0, x: 50}} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50}} transition={{duration: 0.3}}
                 >
                    {/* Step Indicator */}
                     <div className="step-indicator">
                        <div className="step completed"><span>✓</span> Practice Lap</div>
                         <div className="step-arrow">→</div>
                        <div className="step active"><span>2</span> Express Lane</div>
                         <div className="step-arrow">→</div>
                        <div className="step"><span>3</span> Complete</div>
                    </div>
                    {/* Flashbots Status */}
                    <div className="express-status">
                        <div className="flashbots-animation">
                            <div className="bolt">⚡</div>
                            <div className="road"></div>
                        </div>
                        <h3>Submitting via Flashbots Relay</h3>
                        <p>Bypassing public mempool for secure execution...</p>
                        <div className="status-message">{status}</div>
                         {/* Optionally show brief simulation result */}
                        {simulationResults?.success && (
                            <div className="simulation-verified">✅ Simulation Passed</div>
                        )}
                    </div>
                 </motion.div>
              )}

              {/* Step 4: Complete */}
              {step === 'complete' && (
                 <motion.div
                    key="complete"
                    className="purchase-complete purchase-step"
                    initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{duration: 0.4}}
                  >
                    <div className="success-animation">
                        <motion.div className="checkmark" initial={{scale:0}} animate={{scale:1}} transition={{delay: 0.1, type:'spring', stiffness: 300, damping: 15}}>✓</motion.div>
                    </div>
                    <h3>Ticket Secured! 🎉</h3>
                    <p>Your purchase was successfully protected and executed.</p>

                    {/* Display Simulation Results */}
                    {simulationResults && (
                        <SimulationResults results={simulationResults} />
                    )}

                    <div className="ticket-details">
                        <div className="detail-row">
                        <strong>Ticket Type:</strong> {selectedTicket?.type}
                        </div>
                        <div className="detail-row">
                        <strong>Price:</strong> {selectedTicket?.price} ETH
                        </div>
                        <div className="security-stamp">
                        🔒 Protected by Tenderly + Flashbots
                        </div>
                    </div>

                    <div className="completion-actions">
                        <button onClick={() => { setStep('select'); setError(null); setStatus(''); setSelectedTicket(null);}} className="back-btn">
                        Buy Another Ticket
                        </button>
                         {/* Link to view ticket in wallet/garage */}
                         <Link to="/my-garage" className="view-ticket-btn">
                           View in My Garage
                         </Link>
                    </div>
                 </motion.div>
              )}

            </AnimatePresence>
        </div>
    </motion.div>
  );
}

export default SecureTicketPurchase;
