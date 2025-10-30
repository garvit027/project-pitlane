import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import './Overlay.css';

// --- NEW: Real SVG Wheel Component ---
const WheelSVG = () => (
  <svg className="wheel-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    {/* --- NEW: GRADIENT DEFINITIONS ---
      We define the lighting gradients here
    */}
    <defs>
      {/* 1. Gradient for the rubber tire (makes it look rounded) */}
      <radialGradient id="tireGradient" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
        <stop offset="60%" stopColor="#333" /> {/* Inner part of tire */}
        <stop offset="90%" stopColor="#222" /> {/* Middle part */}
        <stop offset="100%" stopColor="#111" /> {/* Outer edge (darker) */}
      </radialGradient>
      
      {/* 2. Gradient for the metallic rim (makes it look shiny) */}
      <linearGradient id="rimGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#d0d0d0" /> {/* Highlight */}
        <stop offset="50%" stopColor="#888" />   {/* Mid-tone */}
        <stop offset="100%" stopColor="#777" /> {/* Shadow */}
      </linearGradient>

      {/* 3. Gradient for the center hub */}
      <radialGradient id="centerHubGradient">
        <stop offset="10%" stopColor="#555" />
        <stop offset="100%" stopColor="#333" />
      </radialGradient>
    </defs>
    {/* --- END GRADIENT DEFINITIONS --- */}

    {/* 1. The main tire (now references the gradient) */}
    <circle className="wheel-tire" cx="50" cy="50" r="45" />
    
    {/* 2. The inner rim (now references the gradient) */}
    <circle className="wheel-rim" cx="50" cy="50" r="25" />
    
    {/* 3. The 5 spokes (now references the gradient) */}
    {[...Array(5)].map((_, i) => (
      <line 
        className="wheel-spoke" 
        key={i} 
        x1="50" y1="50" 
        x2={50 + 25 * Math.cos(i * 2 * Math.PI / 5)} 
        y2={50 + 25 * Math.sin(i * 2 * Math.PI / 5)} 
      />
    ))}
    
    {/* 4. The center hub (now references the gradient) */}
    <circle className="wheel-center" cx="50" cy="50" r="5" />
  </svg>
);
// --- End SVG Wheel ---


// --- Central Login Hub Component ---
const LoginHub = ({ onLoginClick, isAnimatingOut }) => {
  const hubVariants = {
    initial: { opacity: 0, scale: 0.5 },
    animate: { opacity: 1, scale: 1, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.2 } },
    exit: { opacity: 0, scale: 0.7, transition: { duration: 0.4, ease: 'easeIn' } }
  };

  return (
    <motion.div
      className="login-hub-container"
      variants={hubVariants}
      initial="initial"
      animate={isAnimatingOut ? "exit" : "animate"}
      exit="exit"
    >
      <div className="login-wheel-container">
        {/* Use the new SVG wheel */}
        <WheelSVG />
        
        {/* --- Updated: Fire Emitter --- */}
        <div className="fire-emitter">
          {[...Array(40)].map((_, i) => (
            <div
              key={i}
              className="fire-particle"
              // Pass index as CSS variable for animation cone
              style={{ '--i': i }} 
            />
          ))}
        </div>
        {/* --- END FIRE --- */}
      </div>
      <motion.button
        className="login-button"
        onClick={onLoginClick}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        LOGIN
      </motion.button>
    </motion.div>
  );
};
// --- End Login Hub ---


// --- Main Overlay Component ---
export default function Overlay() {
  const { user, isAuthenticated } = useAuth();
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const navigate = useNavigate();

  const handleLoginClick = () => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      navigate('/login');
      setTimeout(() => setIsAnimatingOut(false), 500);
    }, 1000);
  };

  // --- Animation Variants for Quadrants ---
  const quadrantTransition = { duration: 1, ease: [0.76, 0, 0.24, 1] };
  
  const quadrantsVariants = {
    visible: { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1, transition: { duration: 0.5, delay: 0.2 } },
    hidden: { opacity: 0, scale: 0.95 },
    exitTopLeft: { x: "-100vw", y: "-50vh", rotate: -30, opacity: 0, scale: 0.8, transition: quadrantTransition },
    exitTopRight: { x: "100vw", y: "-50vh", rotate: 30, opacity: 0, scale: 0.8, transition: quadrantTransition },
    exitBottomLeft: { x: "-100vw", y: "50vh", rotate: 30, opacity: 0, scale: 0.8, transition: quadrantTransition },
    exitBottomRight: { x: "100vw", y: "50vh", rotate: -30, opacity: 0, scale: 0.8, transition: quadrantTransition },
  };

  const getAnimationState = (quadrant) => {
    if (isAnimatingOut) {
      if (quadrant === 'TL') return 'exitTopLeft';
      if (quadrant === 'TR') return 'exitTopRight';
      if (quadrant === 'BL') return 'exitBottomLeft';
      if (quadrant === 'BR') return 'exitBottomRight';
    }
    return isAuthenticated ? 'visible' : 'visible';
  };
  
  const getInitialState = () => {
      return isAuthenticated ? 'hidden' : 'visible';
  };

  return (
    <div className="overlay-container">
      
      {/* --- Central Hub --- */}
      <AnimatePresence>
        {!isAuthenticated && (
          <LoginHub 
            onLoginClick={handleLoginClick} 
            isAnimatingOut={isAnimatingOut} 
          />
        )}
      </AnimatePresence>

      {/* --- The Four Quadrants --- */}
      
      <motion.div
        className="overlay-section top-left"
        variants={quadrantsVariants}
        initial={getInitialState()}
        animate={getAnimationState('TL')}
      >
        <h1 className="app-title">Project Pitlane</h1>
        <p className="app-subtitle">Your immersive F1 experience</p>
      </motion.div>

      <motion.div
        className="overlay-section top-right"
        variants={quadrantsVariants}
        initial={getInitialState()}
        animate={getAnimationState('TR')}
      >
        <div className="current-race-info">
          <span>Formula Hacks</span>
          <span className="live-status">LIVE</span>
        </div>
        <button className="icon-button">{/* Icon */}</button>
      </motion.div>

      <motion.div
        className="overlay-section bottom-left"
        variants={quadrantsVariants}
        initial={getInitialState()}
        animate={getAnimationState('BL')}
      >
        <div className="fan-hub-widget">
          <h3>QuadForce</h3>
          <p>Tifosi Rank: Grand Prix Veteran</p>
          {isAuthenticated ? (
             <Link to="/profile" className="action-button">My Profile</Link>
          ) : (
             <Link to="/clubs" className="action-button">Enter Fan Hub</Link>
          )}
        </div>
      </motion.div>

      <motion.div
        className="overlay-section bottom-right"
        variants={quadrantsVariants}
        initial={getInitialState()}
        animate={getAnimationState('BR')}
      >
        <NavLink to="/transition-to-tickets" className="action-button primary">
          BUY TICKETS
        </NavLink>
        <Link to="/live-scores" className="action-button">
          LIVE SCORES
        </Link>
        {isAuthenticated ? (
           <Link to="/my-garage" className="action-button">My Garage</Link>
        ) : (
           <Link to="/community" className="action-button">Community Hub</Link>
        )}
      </motion.div>
      
    </div>
  );
}

