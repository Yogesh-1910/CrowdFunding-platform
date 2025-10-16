import React, { useState } from 'react';
import ProjectList from '../components/investor/ProjectList';
import Portfolio from '../components/investor/Portfolio';

const InvestorDashboard = () => {
  const [filter, setFilter] = useState('all');

  return (
    <div className="container dashboard-container">
      <h2>Discover Projects</h2>
      <p>Invest in the next generation of films, series, and anime.</p>
      
      <div className="category-filters">
        <button onClick={() => setFilter('all')} className={filter === 'all' ? 'active' : ''}>All</button>
        <button onClick={() => setFilter('movie')} className={filter === 'movie' ? 'active' : ''}>Movies</button>
        <button onClick={() => setFilter('series')} className={filter === 'series' ? 'active' : ''}>Web Series</button>
        <button onClick={() => setFilter('anime')} className={filter === 'anime' ? 'active' : ''}>Anime</button>
      </div>

      <ProjectList filter={filter} />
      
      {/* This ensures the portfolio is always part of the dashboard */}
      <Portfolio /> 
    </div>
  );
};

export default InvestorDashboard;