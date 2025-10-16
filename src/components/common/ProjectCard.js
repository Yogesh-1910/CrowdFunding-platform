import React from 'react';
import { Link } from 'react-router-dom';

const ProjectCard = ({ project, isProducerView = false, onEdit, onRemove }) => {
    const fundedPercentage =
      project.total_stocks > 0 ? (project.stocks_sold / project.total_stocks) * 100 : 0;
    const availableStocks = project.total_stocks - project.stocks_sold;

    const handleButtonClick = (e, callback) => {
        e.preventDefault();
        callback();
    };

    return (
        <Link to={`/project/${project.id}`} className="project-card">
            <img src={project.background_image_url} alt={project.title} className="card-image" />
            <div className="card-content">
                <h4>{project.title}</h4>
                <p className="card-risk">{project.risk_score}</p>
                
                {/* This part already exists */}
                {isProducerView && (
                    <p className="card-available-stocks">
                        <strong>{availableStocks}</strong> stocks available
                    </p>
                )}

                {/* --- ✅ NEW: Display Funds Raised for Producer --- */}
                {isProducerView && (
                    <p className="card-funds-raised">
                        Funds Raised: <strong>${Number(project.funds_raised || 0).toLocaleString()}</strong>
                    </p>
                )}

                <div className="funding-bar-card">
                    <div className="funding-progress-card" style={{ width: `${fundedPercentage}%` }}></div>
                </div>
                <p className="card-funded">{fundedPercentage.toFixed(1)}% Funded</p>

                {isProducerView && (
                    <div className="card-actions">
                        <button onClick={(e) => handleButtonClick(e, onEdit)} className="btn-edit">Edit</button>
                        <button onClick={(e) => handleButtonClick(e, onRemove)} className="btn-remove">Remove</button>
                    </div>
                )}
            </div>
        </Link>
    );
};

export default ProjectCard;