import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './StadiumView.css';

// Page transition animation props
const pageVariants = {
  initial: {
    opacity: 0,
    x: "100vw"
  },
  in: {
    opacity: 1,
    x: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 20,
      delay: 0.2
    }
  },
  out: {
    opacity: 0,
    x: "-100vw",
    transition: {
      duration: 0.5
    }
  }
};

// --- Dummy Seat Picker ---
const Seat = ({ number, isTaken }) => {
  const [isSelected, setIsSelected] = useState(false);
  const handleClick = () => !isTaken && setIsSelected(!isSelected);

  return (
    <div
      className={`seat ${isTaken ? 'taken' : ''} ${isSelected ? 'selected' : ''}`}
      onClick={handleClick}
    >
      {number}
    </div>
  );
};

const SeatPicker = ({ standName, onBack }) => {
  const seats = [];
  for (let i = 1; i <= 80; i++) {
    seats.push({ number: i, isTaken: Math.random() > 0.8 });
  }

  return (
    <div className="seat-picker-container">
      <button className="stadium-back-button" onClick={onBack}>← Back to Stadium</button>
      <h2>{standName}</h2>
      <p>Select your seats below.</p>
      <div className="screen-indicator">TRACK</div>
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
      <button className="action-button connect-button" style={{width: '100%', marginTop: '20px'}}>
        MINT 2 SEATS (0.8 ETH)
      </button>
    </div>
  );
};

// --- Main Page Component ---
export default function StadiumView() {
  const [selectedStand, setSelectedStand] = useState(null); // 'A', 'B', 'M', etc.

  const handleStandClick = (standName) => {
    console.log("Clicked stand:", standName); // Add console log for debugging
    setSelectedStand(standName);
  };

  const handleBackToStadium = () => {
    setSelectedStand(null);
  };

  const zoomClass = selectedStand ? `zoom-stand-${selectedStand}` : 'zoom-overview';

  const getStandFullName = (code) => {
     // Match these codes to the identifiers used in onClick handlers
     switch (code) {
      case 'A': return 'Sector A';
      case 'B': return 'Sector B';
      case 'M': return 'Sector M';
      case 'G_OrangeTree': return 'Orange Tree Club';
      case 'D': return 'Sector D';
      case 'H': return 'Sector H';
      case 'N': return 'Sector N';
      case 'R': return 'Sector R';
      case 'G_Main': return 'Sector G';
      case 'S': return 'Sector S';
      case 'V': return 'Sector V';
      case 'GRANDPRIXCLUB': return 'Grand Prix Club';
      case 'HEINEKEN': return 'Heineken Village';
      case 'PITSTOP': return 'Pit Stop';
      // Add other stand names if needed (P, I)
      default: return 'Grandstand';
    }
  };

  return (
    <motion.div
      className="stadium-view-container"
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
    >
      <div className="stadium-ui-header">
        <Link to="/" className="stadium-back-button">← Back to Paddock</Link>
        <h2>{selectedStand ? `SELECT SEATS: ${getStandFullName(selectedStand)}` : `SELECT YOUR GRANDSTAND`}</h2>
      </div>

      <div className={`stadium-map-wrapper ${zoomClass}`}>

        {/* --- Your Provided SVG Integrated --- */}
        {/* Adjusted viewBox based on coordinates (approx 0 to 4000) */}
        <svg
          className="stadium-svg"
          viewBox="0 0 4000 4000" // Adjusted viewBox slightly
          role="img"
          xmlns="http://www.w3.org/2000/svg"
        >
          <title>Venue Map</title>
            {/* Group containing stands */}
            {/* Make sure fillOpacity is a number (e.g., 0.8) for React */}
            <g>
              {/* Sector A */}
              {/* Added onClick, changed fillOpacity, strokeWidth, removed fill='unset' */}
              <g className="svg-stand" onClick={() => handleStandClick('A')}>
                <path d="M1418,1275.5l-47.2,-91.5l738,-379.9l1080.1,-17.4l1.6,103l-1055.9,17z" fill="#CDF2A6" stroke="#505154" strokeWidth="3" fillOpacity={0.8}/>
                <text x="2413.5" y="874.3" fontSize="72" textAnchor="middle" fill="#000">A</text>
              </g>
              {/* Sector B (Non-clickable style) */}
              <g className="svg-stand non-clickable">
                <path d="M963.5549,1418.8822l344.7546,-199.05l54.8,94.9136l-344.7546,199.05z" fill="#FFFFFF" stroke="#5f6062" strokeWidth="2" fillOpacity={0.3}/>
                <text x="1163.3" y="1388.4" fontSize="72" textAnchor="middle" fill="#B1BAC2">B</text>
              </g>
              {/* Sector M */}
              <g className="svg-stand" onClick={() => handleStandClick('M')}>
                <path d="M281.1292,1815.1497l295.2194,-170.45l45.05,78.0266l-295.2194,170.45z" fill="#CDF2A6" stroke="#505154" strokeWidth="3" fillOpacity={0.8}/>
                <text x="451.2" y="1790.5" fontSize="72" textAnchor="middle" fill="#000">M</text>
              </g>
               {/* Orange Tree (Mapped to G_OrangeTree) */}
              <g className="svg-stand" onClick={() => handleStandClick('G_OrangeTree')}>
                <path d="M1639.6831,1343.7676l172.9402,-99.85l45.05,78.0266l-172.9402,99.85z" fill="#CDF2A6" stroke="#505154" strokeWidth="3" fillOpacity={0.8}/>
                <text x="1740" y="1310" fontSize="48" textAnchor="middle" fill="#000">ORANGE TREE</text>
              </g>
              {/* Premium Paddock (Non-clickable style) */}
              <g className="svg-stand non-clickable">
                <path d="M581.6821,2007.4141l344.7546,-199.05l54.8,94.9136l-344.7546,199.05z" fill="#FFFFFF" stroke="#5f6062" strokeWidth="2" fillOpacity={0.3}/>
                 <text x="750" y="1980" fontSize="48" textAnchor="middle" fill="#B1BAC2">PREMIUM PADDOCK</text>
              </g>
              {/* Sector D */}
              <g className="svg-stand" onClick={() => handleStandClick('D')}>
                <path d="M232.63756,2519.42202l-154.98642,-463.05489l103.93368,-34.78704l154.98642,463.05489z" fill="#CDF2A6" stroke="#505154" strokeWidth="3" fillOpacity={0.8}/>
                <text x="207.1" y="2292.1" fontSize="72" textAnchor="middle" fill="#000">D</text>
              </g>
               {/* Sector H */}
              <g className="svg-stand" onClick={() => handleStandClick('H')}>
                <path d="M419.99997,3019.26739l-126.35694,-377.51823l103.93368,-34.78704l126.35694,377.51823z" fill="#CDF2A6" stroke="#505154" strokeWidth="3" fillOpacity={0.8}/>
                <text x="408.7" y="2834.7" fontSize="72" textAnchor="middle" fill="#000">H</text>
              </g>
              {/* Sector N (Non-clickable style) */}
              <g className="svg-stand non-clickable">
                <path d="M712.97775,3223.5811l-165.60126,-65.82708l40.48624,-101.85128l165.60126,65.82708z" fill="#FFFFFF" stroke="#5f6062" strokeWidth="2" fillOpacity={0.3}/>
                <text x="650.4" y="3161.3" fontSize="72" textAnchor="middle" fill="#B1BAC2">N</text>
              </g>
              {/* Sector R */}
               <g className="svg-stand" onClick={() => handleStandClick('R')}>
                <path d="M1332.537,3280.0714h-524.3v-109.6h524.3z" fill="#CDF2A6" stroke="#505154" strokeWidth="3" fillOpacity={0.8}/>
                <text x="1070.3" y="3246.8" fontSize="72" textAnchor="middle" fill="#000">R</text>
              </g>
               {/* Sector G (Main G) */}
              <g className="svg-stand" onClick={() => handleStandClick('G_Main')}>
                <path d="M2810.1893,3286.3457h-1419.7v-109.6h1419.7z" fill="#CDF2A6" stroke="#505154" strokeWidth="3" fillOpacity={0.8}/>
                <text x="2100.3" y="3253.1" fontSize="72" textAnchor="middle" fill="#000">G</text>
              </g>
              {/* Sector S (Non-clickable style) */}
              <g className="svg-stand non-clickable">
                <path d="M3091.8719,3280.0064h-158.1v-109.6h158.1z" fill="#FFFFFF" stroke="#5f6062" strokeWidth="2" fillOpacity={0.3}/>
                <text x="3012.8" y="3246.8" fontSize="72" textAnchor="middle" fill="#B1BAC2">S</text>
              </g>
              {/* Sector V (Non-clickable style) */}
              <g className="svg-stand non-clickable">
                <path d="M3254.7,3056.2v-206.6h128.3v206.6z" fill="#FFFFFF" stroke="#5f6062" strokeWidth="2" fillOpacity={0.3}/>
                <text x="3318.8" y="2974.5" fontSize="72" textAnchor="middle" fill="#B1BAC2">V</text>
              </g>
              {/* Grand Prix Club */}
              <g className="svg-stand" onClick={() => handleStandClick('GRANDPRIXCLUB')}>
                <path d="M1647.2286,2054.6818l295.2194,170.45l-45.05,78.0266l-295.2194,-170.45z" fill="#4c9103" stroke="#37383a" strokeWidth="3" fillOpacity={0.8}/>
                 <text x="1770" y="2200" fontSize="48" textAnchor="middle" fill="#FFF">GRAND PRIX</text>
                 <text x="1770" y="2250" fontSize="48" textAnchor="middle" fill="#FFF">CLUB</text>
              </g>
              {/* Heineken Village */}
              <g className="svg-stand" onClick={() => handleStandClick('HEINEKEN')}>
                <path d="M3173.3,1669.4v-241h241v241z" fill="#CDF2A6" stroke="#505154" strokeWidth="3" fillOpacity={0.8}/>
                <text x="3293.8" y="1530" fontSize="48" textAnchor="middle" fill="#000">HEINEKEN</text>
                 <text x="3293.8" y="1580" fontSize="48" textAnchor="middle" fill="#000">VILLAGE</text>
              </g>
              {/* Pit Stop (Non-clickable style) */}
               <g className="svg-stand non-clickable">
                <path d="M643.6612,1605.0849l267.6806,-154.55l45.05,78.0266l-267.6806,154.55z" fill="#FFFFFF" stroke="#5f6062" strokeWidth="2" fillOpacity={0.3}/>
                <text x="780" y="1520" fontSize="48" textAnchor="middle" fill="#B1BAC2">PIT STOP</text>
              </g>
            </g>

            {/* --- Track Outline --- */}
            {/* Using the simpler fill="none" path for the outline */}
            <g>
               <path d="M556.2,1863.5l1545.1,-846.7c13.3,-7.3 28,-11.5 43.1,-12.5c158.3,-10.1 1083,-67.6 1125.9,-36.1c47,34.4 363.1,53.2 644.9,763.8c0,0 -18.8,338.1 -43.8,363.1c-25,25 -72,81.4 -184.7,78.3c-112.7,-3.1 -591.7,-212.9 -591.7,-212.9c0,0 -162.8,-200.3 -115.8,-322.4c47,-122.1 266.1,-428.9 241,-491.5c-22.2,-55.5 -104,-31.4 -144.2,-16.5c-55.2,20.5 -106.5,51.6 -155.3,84.2c-39.6,26.5 -84.9,51 -111,92.4c-23.9,37.9 -38.6,84.1 -59.9,123.9c-35,65.4 -88.8,180.2 -168.2,201.2c-106.4,28.2 -328.7,43.8 -184.7,-328.7c0,0 21.9,-97 -40.7,-97c-62.6,0 -507.1,112.7 -532.2,253.6c-25.1,140.9 -43.8,272.3 37.6,381.9c57.1,76.9 178,120.5 261.5,159c112.8,52 226.4,104.3 345.3,140.8c60.7,18.6 124.2,28.5 185.5,45.7c132.2,37.2 306.8,87.4 392.7,203.5c7.7,10.4 14.6,21.4 20.1,33.3c87.7,191 81.4,187.8 72,532.2c0,0 12.5,109.6 -169,134.6c-181.5,25 -2041.8,0 -2044.2,0c-66.6,-0.9 -134.4,-30.8 -187.6,-69c-60.5,-43.5 -107.3,-103.4 -141.3,-169.3c-40.9,-79.4 -70,-166.5 -70.8,-256.5c-0.8,-91.7 28.3,-184.4 39.7,-275.3c0,0 8.6,-25 -36,-53.2c-44.6,-28.2 -230.1,-90.4 -198.4,-205.4c31.7,-115 230.1,-199.6 230.1,-199.6" fill="none" stroke="#231f20" strokeWidth="17"/>
            </g>
        </svg>

      </div>

      {/* Seat Picker Panel */}
      {selectedStand && (
        <SeatPicker
          standName={getStandFullName(selectedStand)}
          onBack={handleBackToStadium}
        />
      )}
    </motion.div>
  );
}

