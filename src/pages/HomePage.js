import React from 'react';
import { Link } from 'react-router-dom';
import AnimatedBackground from '../components/common/AnimatedBackground'; // Import the new component

const HomePage = () => {
  return (
    // Wrap the content with the animated background
    <AnimatedBackground>
      <div className="container hero-content">
        <h1 className="main-headline">
          Welcome to the Future of <span className="text-blue">Entertainment</span> <span className="text-teal">Investment</span>
        </h1>
        <p className="main-subtitle">
          Connect creators with investors through our intelligent platform. Fund the next blockbuster or discover your next investment opportunity.
        </p>
        <Link to="/signup" className="btn-gradient">
          Get Started
        </Link>
        <div className="sub-links">
          {/* ... (sub-links JSX remains the same) ... */}
        </div>
      </div>
    </AnimatedBackground>
  );
};

export default HomePage;