// pitlane-api/services/mempoolScanner.js
const { ethers } = require('ethers'); // Using v5
require('dotenv').config();

// --- Configuration ---
const ALCHEMY_WSS_URL = process.env.ALCHEMY_WSS_URL; // Your Sepolia WSS RPC URL
const F1_TICKET_CONTRACT_ADDRESS = process.env.F1_TICKET_CONTRACT_ADDRESS; // Contract to monitor

let provider = null;
let ioInstance = null; // To store the Socket.IO instance

const isScannerConfigured = () => {
    const wssOk = !!ALCHEMY_WSS_URL && !ALCHEMY_WSS_URL.includes('YOUR_ALCHEMY_API_KEY');
    const contractOk = !!F1_TICKET_CONTRACT_ADDRESS && ethers.utils.isAddress(F1_TICKET_CONTRACT_ADDRESS);
    return wssOk && contractOk;
};

/**
 * Initializes and starts the mempool scanner.
 * @param {object} io - The Socket.IO server instance from server.js.
 */
const startScanner = (io) => {
    if (!isScannerConfigured()) {
        console.warn('⚠️ Mempool Scanner: Not configured. ALCHEMY_WSS_URL or F1_TICKET_CONTRACT_ADDRESS missing/invalid in .env.');
        return;
    }
    if (!io) {
        console.error('❌ Mempool Scanner: Socket.IO server instance not provided!');
        return;
    }

    ioInstance = io; // Store io instance for emitting alerts
    console.log("Connecting to WebSocket for Mempool Scanner...");

    try {
        // Use WebSocketProvider for pending transactions (ethers v5)
        provider = new ethers.providers.WebSocketProvider(ALCHEMY_WSS_URL);

        provider.on("pending", async (txHash) => {
            if (!txHash) return; // Skip if hash is null/undefined

            try {
                // Fetch transaction details asynchronously
                const tx = await provider.getTransaction(txHash);

                // Check if the transaction is relevant (interacting with our ticket contract)
                if (tx && tx.to && tx.to.toLowerCase() === F1_TICKET_CONTRACT_ADDRESS.toLowerCase()) {
                    console.log(`[Mempool] Detected tx to Ticket Contract: ${txHash}`);

                    // --- Basic Bot Detection Logic ---
                    // Example: Flag transactions with very high gas price (adjust threshold)
                    const highGasThreshold = ethers.utils.parseUnits("100", "gwei"); // Example: 100 Gwei
                    const isSuspicious = tx.gasPrice && tx.gasPrice.gt(highGasThreshold); // Use BigNumber gt()

                    if (isSuspicious) {
                        console.warn(`[RED FLAG] High Gas Price Detected! Hash: ${txHash}, GasPrice: ${ethers.utils.formatUnits(tx.gasPrice, "gwei")} Gwei`);
                        // Emit alert to connected clients via Socket.IO
                        if (ioInstance) {
                            ioInstance.emit('bot-alert', {
                                type: 'HighGasPrice',
                                message: `High Gas Price Detected: ${ethers.utils.formatUnits(tx.gasPrice, "gwei")} Gwei`,
                                txHash: txHash,
                                from: tx.from,
                                gasPrice: ethers.utils.formatUnits(tx.gasPrice, "gwei") // Send formatted string
                            });
                        }
                    }
                    // --- Add more detection rules here ---
                    // e.g., check for known bot addresses, rapid transactions from same address, specific function calls
                }
            } catch (error) {
                // Ignore errors fetching tx details (tx might have been dropped)
                // console.warn(`[Mempool] Error fetching tx ${txHash}:`, error.message);
            }
        });

        // Handle WebSocket provider errors
        provider.on("error", (error) => {
            console.error("❌ Mempool Scanner WebSocket Provider Error:", error);
            // Implement reconnection logic if desired
            // Maybe emit a status update via ioInstance?
            if (ioInstance) {
                 ioInstance.emit('protectionUpdate', { service: 'mempool', status: 'error', message: error.message });
            }
            // Attempt to clean up and restart?
            provider?.websocket.close();
            provider = null;
            setTimeout(() => startScanner(ioInstance), 5000); // Retry connection after 5s
        });

         // Handle WebSocket closure
        provider.websocket.on('close', (code, reason) => {
            console.warn(`Mempool Scanner WebSocket closed: Code=${code}, Reason=${reason}`);
            if (ioInstance) {
                 ioInstance.emit('protectionUpdate', { service: 'mempool', status: 'disconnected' });
            }
             provider = null;
            // Attempt to reconnect if not explicitly closed
            setTimeout(() => startScanner(ioInstance), 5000); // Retry connection after 5s
        });


        console.log("✅ Mempool Scanner ('Watchtower') is running.");
        if (ioInstance) {
             ioInstance.emit('protectionUpdate', { service: 'mempool', status: 'connected' });
        }

    } catch (error) {
        console.error("❌ Failed to initialize Mempool Scanner WebSocket:", error);
         if (ioInstance) {
             ioInstance.emit('protectionUpdate', { service: 'mempool', status: 'error', message: 'Initialization failed' });
        }
    }
};

// Health check function
const healthCheck = async () => {
    const ok = isScannerConfigured();
    // Additional check: Is the provider connected? (More complex to check reliably)
    const connected = provider?._wsReady || false; // Basic check for ethers v5 WS provider
    const detail = ok ? (connected ? 'Scanner configured and connected' : 'Scanner configured but disconnected') : 'Scanner WSS_URL or Contract Address missing/invalid';
    return { ok: ok && connected, detail };
};

module.exports = { startScanner, healthCheck, isScannerConfigured };
