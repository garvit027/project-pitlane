import React, { useState } from 'react'; // 'React' has been removed
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './TicketShop.css'; // We will create this file next

// Page transition animation props
const pageVariants = {
  initial: {
    opacity: 0,
    y: "100vh" // Start off-screen at the bottom
  },
  in: {
    opacity: 1,
    y: 0, // Slide in to the center
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 20
    }
  },
  out: {
    opacity: 0,
    y: "-100vh", // Slide out to the top
    transition: {
      duration: 0.5
    }
  }
};

// A dummy component to render a seat
// In a real app, this data would come from your backend
const Seat = ({ number, isTaken }) => {
  const [isSelected, setIsSelected] = useState(false);

  const handleClick = () => {
    if (!isTaken) {
      setIsSelected(!isSelected);
    }
  };

  return (
    <div 
      className={`seat ${isTaken ? 'taken' : ''} ${isSelected ? 'selected' : ''}`}
      onClick={handleClick}
    >
      {number}
    </div>
  );
};

export default function TicketShop() {
  const [selectedGrandstand, setSelectedGrandstand] = useState('Main Grandstand');
  const [isWalletConnected, setIsWalletConnected] = useState(false);

  const handleMintTicket = () => {
    console.log(`Minting tickets...`);
  };

  const handleConnectWallet = () => {
    console.log('Connecting wallet...');
    setIsWalletConnected(true);
  };

  // Generate a dummy seat map
  const seats = [];
  for (let i = 1; i <= 80; i++) {
    // Make some seats randomly "taken"
    seats.push({ number: i, isTaken: Math.random() > 0.8 });
  }

  return (
    <motion.div
      className="ticket-shop-container"
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
    >
      <div className="ticket-shop-panel">
        <Link to="/" className="back-button">← Back to Pitlane</Link>
        
        <div className="shop-content">
          {/* Left Side: Seat Map */}
          <div className="seat-map-container">
            <h2>Select Your Seat</h2>
            <p>Grandstand: {selectedGrandstand}</p>
            <div className="screen-indicator">SCREEN</div>
            <div className="seat-grid">
              {seats.map(seat => (
                <Seat 
                  key={seat.number} 
                  number={seat.number} 
                  isTaken={seat.isTaken} 
                />
              ))}
            </div>
            <div className="seat-legend">
              <div className="legend-item"><div className="seat available"></div>Available</div>
              <div className="legend-item"><div className="seat selected"></div>Selected</div>
              <div className="legend-item"><div className="seat taken"></div>Taken</div>
            </div>
          </div>
          
          {/* Right Side: Minting Info */}
          <div className="minting-container">
            <h2>MINT YOUR PASS</h2>
            <p className="modal-subtitle">Monaco Grand Prix 2025</p>

            <div className="form-group">
              <label htmlFor="grandstand">Select Grandstand</label>
              <select 
                id="grandstand" 
                value={selectedGrandstand} 
                onChange={(e) => setSelectedGrandstand(e.target.value)}
              >
                <option value="Main Grandstand">Main Grandstand (Sec. A)</option>
                <option value="Turn 1">Turn 1 (Casino)</option>
                <option value="Swimming Pool">Swimming Pool Complex</option>
                <option value="Rascasse">Rascasse</option>
              </select>
            </div>

            <div className="price-info">
              <p>Total Price:</p>
              <h3>0.5 ETH</h3>
            </div>

            {isWalletConnected ? (
              <button className="action-button mint-button" onClick={handleMintTicket}>
                MINT TICKET
              </button>
            ) : (
              <button className="action-button connect-button" onClick={handleConnectWallet}>
                CONNECT WALLET
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

