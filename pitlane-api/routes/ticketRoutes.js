// pitlane-api/routes/ticketRoutes.js
const express = require('express');
const router = express.Router();
// May need models like Race, Stand, Seat if you create them
// const Race = require('../models/Race');
// const Stand = require('../models/Stand');
// const Seat = require('../models/Seat');

// --- GET /api/tickets/races ---
// Get a list of upcoming races/events
router.get('/races', async (req, res) => {
    try {
        // TODO: Fetch list of races from DB or external source
        console.log("Fetching list of races...");
        const mockRaces = [
            { raceId: 'monaco-2025', name: 'Monaco Grand Prix 2025', circuit: 'Circuit de Monaco', date: new Date(Date.now() + 60*24*60*60*1000) },
            { raceId: 'silverstone-2025', name: 'British Grand Prix 2025', circuit: 'Silverstone Circuit', date: new Date(Date.now() + 90*24*60*60*1000) },
        ];
        res.json(mockRaces);
    } catch (error) {
        console.error("Error fetching races:", error);
        res.status(500).json({ error: 'Failed to retrieve races.' });
    }
});

// --- GET /api/tickets/races/:raceId/stands ---
// Get available grandstands/sections for a specific race
router.get('/races/:raceId/stands', async (req, res) => {
    try {
        const { raceId } = req.params;
        // TODO: Fetch stands for the given raceId from DB or config
        console.log(`Fetching stands for race: ${raceId}`);

        // Using clubConfig as a placeholder structure source - ADAPT THIS
        const clubsConfig = require('../clubConfig'); // Reuse or create a dedicated stands config
        const standList = Object.keys(clubsConfig).map(id => ({ // Map config/DB data
             id: id, // e.g., 'ferrari' -> use unique stand IDs like 'A', 'B', 'G_Main'
             name: clubsConfig[id].name, // Use actual stand name e.g., 'Sector A'
             // Add other relevant stand data: capacity, price range, location on map
        }));
         // Filter/modify based on raceId if necessary

        res.json(standList); // Send list of stands for the map

    } catch (error) {
        console.error(`Error fetching stands for race ${req.params.raceId}:`, error);
        res.status(500).json({ error: 'Failed to retrieve grandstands.' });
    }
});

// --- GET /api/tickets/races/:raceId/stands/:standId/seats ---
// Get seat availability for a specific stand at a specific race
router.get('/races/:raceId/stands/:standId/seats', async (req, res) => {
    try {
        const { raceId, standId } = req.params;
        // TODO: Fetch seat status (availability) for this stand/race from DB
        // This likely involves checking the Ticket collection for owned tickets
        console.log(`Fetching seats for race: ${raceId}, stand: ${standId}`);

        // Example: Query Ticket model for this event/section
        // const ownedSeats = await Ticket.find({
        //     'eventDetails.raceId': raceId,
        //     'seatDetails.section': standId
        // }).select('seatDetails.number');
        // const takenSeatNumbers = ownedSeats.map(t => t.seatDetails.number);

        // Generate mock seat data, marking some as taken
        const seats = [];
        const totalSeats = 80; // Example total
        for (let i = 1; i <= totalSeats; i++) {
            seats.push({
                id: `${standId}-S${i}`,
                number: i,
                // isTaken: takenSeatNumbers.includes(i) // Use real data when available
                isTaken: Math.random() > 0.7 // Mock random availability
            });
        }

        res.json(seats);

    } catch (error) {
        console.error(`Error fetching seats for ${req.params.raceId}/${req.params.standId}:`, error);
        res.status(500).json({ error: 'Failed to retrieve seat availability.' });
    }
});


// Health check if desired
// router.health = async () => ({ ok: true });

module.exports = router;
