import React from 'react'; // Added React import

// This service handles interactions related to purchasing/minting tickets via the backend API.

// --- IMPORTANT: Replace with your actual backend API URL ---
// This should point to your Port 3001 backend (the one with dubRoutes.js)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

/**
 * Initiates the ticket purchase process by calling the backend API.
 * The backend handles validation, simulation (Tenderly), private relay (Flashbots), and minting.
 *
 * @param {object} purchaseDetails - Information needed for the purchase.
 * @param {string} purchaseDetails.userAddress - The wallet address of the buyer.
 * @param {string} purchaseDetails.raceId - Identifier for the race/event.
 * @param {Array<object>} purchaseDetails.selectedSeats - Array of selected seat objects (e.g., [{ section: 'A', row: 5, seat: 12 }, ...]).
 * @param {string} [purchaseDetails.signature] - Optional: If backend requires a pre-signed message for authorization or payment off-chain.
 *
 * @returns {Promise<object>} - A promise that resolves with the backend response (e.g., { success: true, transactionHash: '0x...', ticketIds: [...] })
 * or rejects with an error containing details from the backend.
 * @throws {Error} If the API call fails or the backend returns an error.
 */
export const purchaseTickets = async (purchaseDetails) => {
  // 1. Get Authentication Token (from localStorage or Auth context)
  //    Auth context is preferred but localStorage is simpler for this example
  const token = localStorage.getItem('f1_token');
  if (!token) {
    console.error("purchaseTickets: No authentication token found.");
    throw new Error("Authentication required to purchase tickets.");
  }
  if (!purchaseDetails || !purchaseDetails.userAddress || !purchaseDetails.selectedSeats || purchaseDetails.selectedSeats.length === 0) {
      throw new Error("Invalid purchase details provided.");
  }

  console.log("Initiating ticket purchase via backend:", purchaseDetails);

  // --- TODO: Confirm Backend Endpoint ---
  // Replace '/purchase-ticket' with the actual endpoint defined in your backend (e.g., in dubRoutes.js)
  const purchaseEndpoint = `${API_BASE_URL}/purchase-ticket`;
  // ------------------------------------

  try {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` // Send the JWT token
    };

    // 2. Make the API Call to the Backend
    const response = await fetch(purchaseEndpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(purchaseDetails), // Send user address, selected seats, raceId etc.
    });

    // 3. Process the Response
    const result = await response.json(); // Attempt to parse JSON body even on error

    if (!response.ok) {
      // If the API returns a specific error message in the JSON body, use it
      console.error(`Backend purchase error (${response.status}):`, result);
      throw new Error(result.message || `Failed to purchase ticket: ${response.statusText}`);
    }

    // 4. Return Success Data
    console.log("Ticket purchase API successful:", result);
    // Assuming backend returns { success: true, transactionHash: '...', ticketIds: [...] } on success
    return result;

  } catch (error) {
    console.error("Error in purchaseTickets service:", error);
    // Rethrow the error so the component (e.g., SecureTicketPurchase) can catch it
    // and display appropriate feedback to the user.
    throw error;
  }
};

// --- Other Potential Ticket-Related Functions ---

/**
 * Fetches details about available seats for a specific grandstand/section.
 * @param {string} raceId - Identifier for the race.
 * @param {string} standId - Identifier for the grandstand/section.
 * @returns {Promise<Array>} - Array of seat objects with availability status.
 */
export const getSeatAvailability = async (raceId, standId) => {
    // TODO: Implement API call to fetch seat data
    console.log(`Fetching seat availability for ${raceId}, stand ${standId}...`);
    // const response = await fetch(`${API_BASE_URL}/races/${raceId}/stands/${standId}/seats`);
    // ... handle response ...

    // Mock data for now:
    await new Promise(resolve => setTimeout(resolve, 300));
    const seats = [];
    for (let i = 1; i <= 80; i++) {
        seats.push({ id: `${standId}-S${i}`, number: i, isTaken: Math.random() > 0.7 });
    }
    return seats;
};

/**
 * Fetches details about available grandstands/sections for a specific race.
 * @param {string} raceId - Identifier for the race.
 * @returns {Promise<Array>} - Array of stand objects.
 */
export const getGrandstands = async (raceId) => {
     // TODO: Implement API call to fetch stand data
    console.log(`Fetching grandstands for ${raceId}...`);
     // const response = await fetch(`${API_BASE_URL}/races/${raceId}/stands`);
     // ... handle response ...

     // Mock data for now:
     await new Promise(resolve => setTimeout(resolve, 200));
     // Return data matching the structure expected by StadiumView (or adapt StadiumView)
     return [
         { id: 'A', name: 'Sector A', /* ... other data like capacity, price range ... */ },
         { id: 'B', name: 'Sector B', /* ... */ },
         { id: 'M', name: 'Sector M', /* ... */ },
         { id: 'G_OrangeTree', name: 'Orange Tree Club', /* ... */ },
         { id: 'D', name: 'Sector D', /* ... */ },
         { id: 'H', name: 'Sector H', /* ... */ },
         { id: 'R', name: 'Sector R', /* ... */ },
         { id: 'G_Main', name: 'Sector G', /* ... */ },
         { id: 'GRANDPRIXCLUB', name: 'Grand Prix Club', /* ... */ },
         { id: 'HEINEKEN', name: 'Heineken Village', /* ... */ },
         // Add all stands defined in your SVG/backend
     ];
};

