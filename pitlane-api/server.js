// pitlane-api/server.js
require('dotenv').config(); // Load .env variables FIRST

const express = require('express');
const cors = require('cors');
const http = require('http'); // Required if integrating Socket.IO here later (e.g., for mempool scanner alerts)
// const { Server } = require("socket.io"); // If integrating Socket.IO

const dbConfig = require('./config/db'); // Import DB config (connectDB, healthCheck)
const { authMiddleware } = require('./middleware/authMiddleware'); // Import standard auth middleware

// --- Connect to Database ---
dbConfig.connectDB();

// --- Import Route Handlers ---
// It's good practice to import routes after DB connection attempt
const authRoutes = require('./routes/authRoutes');
const clubRoutes = require('./routes/clubRoutes');
const userProfileRoutes = require('./routes/userProfileRoutes'); // Placeholder created
const ticketRoutes = require('./routes/ticketRoutes');     // Placeholder created
const web3Routes = require('./routes/web3Routes');         // Placeholder created

// --- Import Services (primarily for health checks or initial setup if needed) ---
// Note: These services are mostly used *within* the route handlers, not directly in server.js usually
const mempoolService = require('./services/mempoolScanner');
const tenderlyService = require('./services/tenderlySimulator');
const flashbotsService = require('./services/flashbotsRelay');

// --- App & Server Setup ---
const app = express();
const port = process.env.PORT || 3001;
// If you decide to add Socket.IO directly to this server (e.g., for mempool alerts):
// const server = http.createServer(app);
// const io = new Server(server, { cors: { origin: "*" } });

// --- Core Middleware ---
app.use(cors()); // Enable Cross-Origin Resource Sharing for your frontend
app.use(express.json()); // Allow app to parse JSON request bodies

// --- API Routes ---
// Mount the different route handlers under specific base paths
app.use('/api/auth', authRoutes);         // Public auth endpoints
app.use('/api/clubs', clubRoutes);         // Public list + protected perks endpoints
app.use('/api/users', userProfileRoutes); // Protected user profile endpoints
app.use('/api/tickets', ticketRoutes);     // Public (?) ticket/stand/seat data endpoints
app.use('/api/web3', web3Routes);         // Protected simulation/Flashbots endpoints

// --- Root / Health Check Endpoint ---
app.get('/api/health', async (req, res) => {
    const checks = {};
    // Gather health status from different modules
    try { checks.database = dbConfig.healthCheck ? await dbConfig.healthCheck() : { ok: true, detail: 'Check N/A' }; } catch(e) { checks.database = { ok: false, detail: e.message }; }
    try { checks.authConfig = authRoutes.health ? await authRoutes.health() : { ok: true, detail: 'Check N/A' }; } catch(e) { checks.authConfig = { ok: false, detail: e.message }; }
    try { checks.clubConfig = clubRoutes.health ? await clubRoutes.health() : { ok: true, detail: 'Check N/A' }; } catch(e) { checks.clubConfig = { ok: false, detail: e.message }; }
    try { checks.mempoolConfig = mempoolService.healthCheck ? await mempoolService.healthCheck() : { ok: true, detail: 'Check N/A' }; } catch(e) { checks.mempoolConfig = { ok: false, detail: e.message }; }
    try { checks.flashbotsConfig = flashbotsService.healthCheck ? await flashbotsService.healthCheck() : { ok: true, detail: 'Check N/A' }; } catch(e) { checks.flashbotsConfig = { ok: false, detail: e.message }; }
    try { checks.tenderlyConfig = tenderlyService.healthCheck ? await tenderlyService.healthCheck() : { ok: true, detail: 'Check N/A' }; } catch(e) { checks.tenderlyConfig = { ok: false, detail: e.message }; }
    // Add checks for userProfileRoutes, ticketRoutes, web3Routes if they have health checks

    // Determine overall status
    const overall = Object.values(checks).every(c => c.ok);
    res.status(overall ? 200 : 503).json({
        ok: overall,
        server: 'pitlane-api',
        status: 'Running',
        checks: checks,
        timestamp: new Date()
     });
});

// --- Optional: Global Error Handler ---
app.use((err, req, res, next) => {
  console.error("Global Error Handler:", err.stack);
  res.status(500).send({ error: 'Something went wrong!', details: err.message });
});

// --- Start Mempool Scanner (If enabled and handled here) ---
// Note: Your previous server.js snippet suggested mempoolScanner might need the 'io' instance.
// If you keep the separate Socket.IO server, the mempool scanner might need to connect
// to THAT server as a client to emit alerts, or use another messaging system (like Redis Pub/Sub).
// For simplicity here, we assume it logs or handles alerts internally if run on this server.
if (process.env.ENABLE_MEMPOOL_SCANNER === 'true') {
    if (mempoolService.startScanner && mempoolService.isScannerConfigured()) {
        console.log("ℹ️ Starting Mempool Scanner Service...");
        // If mempoolService needs io, you'd integrate the http server and io instance creation above
        // mempoolService.startScanner(io);
        mempoolService.startScanner(); // Assuming it runs standalone for now
    } else {
        console.warn("⚠️ Mempool Scanner enabled but service is not configured or startScanner not found.");
    }
} else {
    console.log("ℹ️ Mempool Scanner disabled.");
}


// --- Start Server ---
// Use server.listen if integrating Socket.IO here
app.listen(port, () => {
  console.log(`✅ pitlane-api Backend listening on port ${port}`);
  console.log(`🔗 API Health Check: http://localhost:${port}/api/health`);

  // Log status of optional services after server starts
   if (flashbotsService.isFlashbotsConfigured && flashbotsService.isFlashbotsConfigured()) { // Check function exists before calling
       console.log("✅ Flashbots Relay ('Express Lane') appears configured.");
   } else {
       console.warn("⚠️ Flashbots relay not configured. 'Express Lane' API endpoint may fail.");
   }
   if (tenderlyService.isTenderlyConfigured && tenderlyService.isTenderlyConfigured()) {
        console.log("✅ Tenderly Simulator appears configured.");
   } else {
       console.warn("⚠️ Tenderly Simulator not configured. Simulation API endpoint may fail.");
   }
});

