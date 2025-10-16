import React, { useState, useEffect } from 'react';

// Import all 14 posters
import poster1 from '../../assets/images/poster1.jpg';
import poster2 from '../../assets/images/poster2.jpg';
import poster3 from '../../assets/images/poster3.jpg';
import poster4 from '../../assets/images/poster4.jpg';
import poster5 from '../../assets/images/poster5.jpg';
import poster6 from '../../assets/images/poster6.jpg';
import poster7 from '../../assets/images/poster7.jpg';
import poster8 from '../../assets/images/poster8.jpg';
import poster9 from '../../assets/images/poster9.jpg';
import poster10 from '../../assets/images/poster10.jpg';
import poster11 from '../../assets/images/poster11.jpg';
import poster12 from '../../assets/images/poster12.jpg';
import poster13 from '../../assets/images/poster13.jpg';
import poster14 from '../../assets/images/poster14.jpg';

const backgroundPosters = [
  poster1, poster2, poster3, poster4, poster5, poster6, poster7,
  poster8, poster9, poster10, poster11, poster12, poster13, poster14
];

const AnimatedBackground = ({ children }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex(prevIndex => (prevIndex + 1) % backgroundPosters.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="hero-section-with-background">
      <div className="hero-background">
        {backgroundPosters.map((poster, index) => (
          <img
            key={index}
            src={poster}
            alt="Movie Poster Background"
            className={`background-image ${index === currentIndex ? 'active' : ''}`}
          />
        ))}
        <div className="hero-overlay"></div>
      </div>
      {/* This will render the actual page content (forms, hero text, etc.) */}
      {children}
    </div>
  );
};

export default AnimatedBackground;