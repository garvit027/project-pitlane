import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
// import { useAuth } from '../hooks/useAuth'; // You'll likely need your auth hook
// import * as web3Service from '../services/web3Service'; // And your web3 service
import './WalletLogin.css'; // We'll create basic styles

// Page transition animation props (Simple fade)
const pageVariants = {
  initial: { opacity: 0 },
  in: { opacity: 1, transition: { duration: 0.5 } },
  out: { opacity: 0, transition: { duration: 0.3 } }
};

function WalletLogin() {
  // const { login } = useAuth(); // Get login function from auth context
  const navigate = useNavigate();
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);

  const handleConnectWallet = async () => {
    setIsConnecting(true);
    setError(null);
    console.log("Attempting to connect wallet...");

    try {
      // --- Placeholder for Actual Wallet Connection Logic ---
      // Example using a hypothetical web3Service:
      // const connectionResult = await web3Service.connectWallet();
      // if (connectionResult.success) {
      //    // Call your authentication logic (e.g., sign a message, verify on backend)
      //    const authResult = await login(connectionResult.address, connectionResult.provider); // Pass necessary info to auth hook
      //    if (authResult.success) {
      //       console.log('Wallet connected and authenticated:', connectionResult.address);
      //       navigate('/'); // Redirect to home page after successful login
      //    } else {
      //       throw new Error(authResult.message || 'Authentication failed.');
      //    }
      // } else {
      //    throw new Error(connectionResult.message || 'Failed to connect wallet.');
      // }

      // --- Mock Success ---
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate connection delay
      console.log('Mock wallet connected: 0xabc...123');
      // In a real app, call login() from useAuth here
      navigate('/'); // Redirect home after mock success
      // --- End Mock ---

    } catch (err) {
      console.error("Wallet connection error:", err);
      setError(err.message || 'An unexpected error occurred.');
      setIsConnecting(false);
    }
    // No finally block needed here as navigation happens on success
  };

  return (
    <motion.div
      className="wallet-login-container"
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
    >
      <div className="wallet-login-panel">
        <div className="login-header">
          <h2>Connect Wallet</h2>
          <p>Connect your Web3 wallet to access the F1 Digital Paddock.</p>
        </div>

        <div className="login-features">
           <p>Access exclusive features:</p>
           <ul>
              <li>Secure Ticket Purchasing</li>
              <li>NFT-Gated Fan Clubs</li>
              <li>Community Chat</li>
              <li>And More!</li>
           </ul>
        </div>

        {/* Placeholder for Wallet Options if using Web3Modal, etc. */}
        {/* <div className="wallet-options"> ... </div> */}

        <button
          className="connect-wallet-button"
          onClick={handleConnectWallet}
          disabled={isConnecting}
        >
          {isConnecting ? (
            <>
              <div className="mini-spinner"></div> Connecting...
            </>
          ) : (
            'Connect Wallet (e.g., MetaMask)'
          )}
        </button>

        {error && <p className="error-message">{error}</p>}

        <p className="login-footer">
          Need a wallet? Learn more at{' '}
          <a href="https://metamask.io/" target="_blank" rel="noopener noreferrer">
            MetaMask.io
          </a>
        </p>
      </div>
    </motion.div>
  );
}

// Ensure this file has a default export
export default WalletLogin;
