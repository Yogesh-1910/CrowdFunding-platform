import React from 'react';

const SimulationPanel = () => (
  <div>
    <h3>Project Outcome Simulation</h3>
    {/* Add simulation form and display results */}
    <select>
      <option>Select a project to simulate</option>
    </select>
    <input type="number" placeholder="Gross Revenue" />
    <button>Run Simulation</button>
  </div>
);

export default SimulationPanel;