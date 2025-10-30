// pitlane-api/routes/web3Routes.js
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware'); // Protect these routes
const tenderlyService = require('../services/tenderlySimulator');
const flashbotsService = require('../services/flashbotsRelay');

// --- POST /api/web3/simulate-tx ---
// Endpoint for Tenderly simulation. Requires authentication.
router.post('/simulate-tx', authMiddleware, async (req, res) => {
    // signedTx might not be needed if Tenderly simulates based on unsigned data + from address
    // Adjust required fields based on tenderlyService implementation
    const { to, data, value, from } = req.body;
    const userAddress = req.user.address; // Address from verified JWT

    // Ensure 'from' address matches authenticated user
    if (from?.toLowerCase() !== userAddress) {
        return res.status(403).json({ error: 'Transaction `from` address does not match authenticated user.' });
    }
    if (!to || !data) { // Value can be optional (defaults to 0)
        return res.status(400).json({ error: '`to`, `data`, and `from` are required for simulation' });
    }

    try {
        console.log(`Simulating tx for ${userAddress}: To=${to}, Data=${data.slice(0,10)}...`);
        // Construct the transaction object for simulation service
        const txToSimulate = {
            to,
            data,
            value: value || '0x0', // Default value if not provided
            from: userAddress
            // The service might add gasLimit, gasPrice: '0' etc.
        };

        // Call the Tenderly simulation service function
        // Pass the transaction data, not a pre-signed tx for standard simulation
        const simulationResult = await tenderlyService.simulateTransaction(txToSimulate); // Pass unsigned tx object

        console.log(`Simulation result for ${userAddress}:`, simulationResult);
        res.json(simulationResult); // Send result back to frontend

    } catch (error) {
        console.error(`Simulation failed for ${userAddress}:`, error);
        res.status(500).json({ success: false, error: 'Simulation failed', details: error.message });
    }
});

// --- POST /api/web3/express-lane ---
// Endpoint for sending a SIGNED transaction via Flashbots. Requires authentication.
router.post('/express-lane', authMiddleware, async (req, res) => {
    const { signedTx } = req.body; // Expecting the raw signed transaction string
    const userAddress = req.user.address; // Address from JWT

    if (!signedTx || !signedTx.startsWith('0x')) {
        return res.status(400).json({ error: 'Valid `signedTx` (raw signed transaction hex string) is required.' });
    }

    // Check if Flashbots service is configured/available
    if (!flashbotsService.isFlashbotsConfigured || !flashbotsService.isFlashbotsConfigured()) {
         console.warn(`Flashbots endpoint called by ${userAddress} but service is not configured.`);
        return res.status(503).json({ error: 'Express Lane service is temporarily unavailable.' });
    }

    try {
        console.log(`Sending signed tx for ${userAddress} to Flashbots...`);
        // Call the Flashbots service function
        const result = await flashbotsService.sendToFlashbots(signedTx);

        console.log(`Flashbots submission result for ${userAddress}:`, result);
        // Add transaction hash if available in result
        res.json({ message: 'Transaction submitted to Express Lane!', success: result.success, details: result.message });

    } catch (error) {
        console.error(`Flashbots submission failed for ${userAddress}:`, error);
        res.status(500).json({ success: false, error: 'Flashbots relay failed', details: error.message });
    }
});

// Health checks for dependent services can be added here if needed
// router.health = async () => { ... }

module.exports = router;
