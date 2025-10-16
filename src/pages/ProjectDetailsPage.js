import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProjectById, purchaseStocks, getInvestorPortfolio } from '../api/mockApi';
import { useAuth } from '../context/AuthContext';
import { ProjectContext } from '../context/ProjectContext';

const ProjectDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, updateUser: updateAuthUser } = useAuth(); // Get updateUser from AuthContext
    const { refreshProjects } = useContext(ProjectContext);

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [stockCount, setStockCount] = useState(1);
    const [ownedStocks, setOwnedStocks] = useState(0);

    // Fetch project data and portfolio data on load
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const projectData = await getProjectById(id);
                setProject(projectData);

                if (user && user.role === "INVESTOR") {
                    const portfolioData = await getInvestorPortfolio(user.id);
                    const portfolioItem = portfolioData.find(item => item.project_id === parseInt(id));
                    setOwnedStocks(portfolioItem ? portfolioItem.num_stocks : 0);
                }
            } catch (error) {
                console.error("Failed to fetch project details:", error);
                setProject(null); // Set project to null on error
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id, user]);

    const handlePurchase = async () => {
        if (!user) {
            alert("Please log in to invest.");
            navigate("/login");
            return;
        }
        if (!project) return;

        const investmentCost = stockCount * project.stock_price;
        if (window.confirm(`You are about to invest $${investmentCost.toLocaleString()} from your wallet. Proceed?`)) {
            try {
                const response = await purchaseStocks(user.id, project.id, Number(stockCount));
                
                // Immediately update the user's wallet balance in the global context
                updateAuthUser({ ...user, wallet_balance: response.newBalance });
                
                alert(`Successfully purchased ${stockCount} share(s)!`);
                
                // Refresh project data to show updated funding status
                await refreshProjects(); 
                
                // Manually update owned stocks for immediate UI feedback
                setOwnedStocks(prev => prev + Number(stockCount));

            } catch (error) {
                // Display the specific error from the backend (e.g., "Insufficient wallet balance.")
                alert("Failed to complete purchase: " + error.message);
            }
        }
    };

    const handleIncrement = () => {
        if (project) {
            const availableStocks = project.total_stocks - project.stocks_sold;
            if (stockCount < availableStocks) {
                setStockCount(stockCount + 1);
            }
        }
    };

    const handleDecrement = () => {
        if (stockCount > 1) {
            setStockCount(stockCount - 1);
        }
    };

    if (loading) return <p className="container">Loading project...</p>;
    if (!project) return <p className="container">Project not found or failed to load.</p>;

    const yourInvestment = stockCount * project.stock_price;
    const availableStocks = project.total_stocks - project.stocks_sold;
    const investedAmount = ownedStocks * project.stock_price;

    return (
        <div className={`container project-details-container ${user?.role !== "INVESTOR" ? "producer-view" : ""}`}>
            {/* --- Left Column --- */}
            <div className="project-details-left">
                <img src={project.background_image_url} alt={project.title} className="project-image" />
                <h3>Investment Summary</h3>
                <div className="summary-item">
                    <span className="label">Total Required:</span>
                    <span className="value">${project.shortage_amount.toLocaleString()}</span>
                </div>
                <div className="summary-item">
                    <span className="label">Price per Stock:</span>
                    <span className="value">${project.stock_price.toLocaleString()}</span>
                </div>
                <div className="summary-item">
                    <span className="label">Available Stocks:</span>
                    <span className="value" style={{ color: "#ef5350" }}>{availableStocks.toLocaleString()}</span>
                </div>

                {user && user.role === "INVESTOR" && (
                    <>
                        <div className="summary-item owned">
                            <span className="label">Stocks You Own:</span>
                            <span className="value">{ownedStocks}</span>
                        </div>
                        <div className="summary-item invested">
                            <span className="label">Total Invested:</span>
                            <span className="value">${investedAmount.toLocaleString()}</span>
                        </div>
                    </>
                )}
            </div>

            {/* --- Right Column (INVESTORS ONLY) --- */}
            {user && user.role === "INVESTOR" && (
                <div className="project-details-right">
                    <h2>Investment Calculator</h2>
                    <p>Your Wallet Balance: <strong className="wallet-balance">${Number(user.wallet_balance || 0).toLocaleString()}</strong></p>
                    <div className="stock-control">
                        <button onClick={handleDecrement} className="stock-btn minus">-</button>
                        <span className="stock-count">{stockCount}</span>
                        <button onClick={handleIncrement} className="stock-btn plus">+</button>
                    </div>
                    <div className="total-investment">
                        <p style={{ margin: 0 }}>Total Investment Amount</p>
                        <h2 className="amount">${yourInvestment.toLocaleString()}</h2>
                        <span className="breakdown">{stockCount} stocks × ${project.stock_price} per stock</span>
                    </div>
                    <button onClick={handlePurchase} className="btn btn-secondary" style={{ width: "100%" }} disabled={yourInvestment > user.wallet_balance}>
                        {yourInvestment > user.wallet_balance ? "Insufficient Balance" : "Invest Now"}
                    </button>
                    <div className="investment-terms">
            <h4>Investment Terms:</h4>
            <ul>
              <li>Minimum investment: 1 stock</li>
              <li>Returns based on project performance</li>
              <li>Transparent profit sharing model</li>
              <li>Secure transactions (demo)</li>
            </ul>
          </div>
                </div>
            )}
        </div>
    );
};

export default ProjectDetailsPage;
