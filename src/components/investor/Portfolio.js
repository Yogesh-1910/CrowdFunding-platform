import React, { useState, useEffect } from 'react';
import { getInvestorPortfolio, getProjects } from '../../api/mockApi';
import { useAuth } from '../../context/AuthContext';

const Portfolio = () => {
    const [portfolio, setPortfolio] = useState([]);
    const [projects, setProjects] = useState([]);
    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            getInvestorPortfolio(user.id).then(setPortfolio);
            getProjects().then(setProjects);
        }
    }, [user]);

    const getProjectTitle = (id) => {
        const project = projects.find(p => p.id === id);
        return project ? project.title : 'Loading...';
    };

    // Don't render anything if the portfolio is empty
    if (!portfolio.length) {
        return null;
    }

    return (
        <div className="portfolio-section">
            <h3>My Portfolio</h3>
            <table className="portfolio-table">
                <thead>
                    <tr>
                        <th>Project Title</th>
                        <th>Shares Held</th>
                        <th>Amount Invested</th>
                    </tr>
                </thead>
                <tbody>
                    {portfolio.map((item, index) => (
                        <tr key={index}>
                            <td>{getProjectTitle(item.project_id)}</td>
                            <td>{item.num_stocks}</td>
                            <td>${item.amount_paid.toLocaleString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Portfolio;