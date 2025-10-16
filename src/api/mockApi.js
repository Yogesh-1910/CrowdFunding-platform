import axios from 'axios';

// The address of your running backend server
const API_URL = 'http://localhost:5000/api';

// --- USER AUTH & PROFILE (Connected to Backend) ---
export const loginUser = async (email, password) => {
    try {
        const response = await axios.post(`${API_URL}/login`, { email, password });
        if (response.data.token) {
            localStorage.setItem('crowdfundcine-token', response.data.token);
        }
        return response.data.user;
    } catch (error) {
        throw new Error(error.response?.data?.message || 'Login failed');
    }
};

export const updateUser = async (userId, updatedData) => {
    try {
        const response = await axios.put(`${API_URL}/users/profile/${userId}`, updatedData);
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to update profile');
    }
};

export const signupUser = async (userData) => {
    try {
        const response = await axios.post(`${API_URL}/signup`, userData);
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || 'Signup failed');
    }
};


// --- PROJECTS (Connected to Backend) ---
export const getProjects = async () => {
    try {
        const response = await axios.get(`${API_URL}/projects`);
        return response.data;
    } catch (error) {
        console.error("Failed to fetch projects:", error);
        return [];
    }
};

export const getProjectById = async (id) => {
    try {
        const response = await axios.get(`${API_URL}/projects/${id}`);
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to fetch project');
    }
};

export const createProject = async (projectData) => {
    try {
        const response = await axios.post(`${API_URL}/projects`, projectData);
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to create project');
    }
};

export const updateProject = async (projectId, updatedData) => {
    try {
        const response = await axios.put(`${API_URL}/projects/${projectId}`, updatedData);
        return response.data;
    } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to update project');
    }
};

export const removeProject = async (projectId) => {
    try {
        await axios.delete(`${API_URL}/projects/${projectId}`);
        return { success: true };
    } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to remove project');
    }
};


// --- STOCK PURCHASE (Wallet System) ---
export const purchaseStocks = async (userId, projectId, numStocks) => {
    try {
        // This now calls the internal investment endpoint on the backend
        const response = await axios.post(`${API_URL}/invest`, { userId, projectId, numStocks });

        // The portfolio continues to use localStorage as requested
        let portfolio = JSON.parse(localStorage.getItem('crowdfundcine-portfolio') || '[]');
        const cost = response.data.cost; // Get the actual cost from the backend

        const portfolioItemIndex = portfolio.findIndex(item => item.project_id === projectId && item.userId === userId);

        if (portfolioItemIndex > -1) {
            portfolio[portfolioItemIndex].num_stocks += numStocks;
            portfolio[portfolioItemIndex].amount_paid += cost;
        } else {
            portfolio.push({ userId, project_id: projectId, num_stocks: numStocks, amount_paid: cost });
        }
        localStorage.setItem('crowdfundcine-portfolio', JSON.stringify(portfolio));

        // Return the success status and the new wallet balance from the backend
        return { success: true, newBalance: response.data.newBalance };

    } catch (error) {
        // Propagate the specific error from the backend (e.g., "Insufficient wallet balance.")
        throw new Error(error.response?.data?.message || "Investment failed");
    }
};


// --- PORTFOLIO (Still uses localStorage as requested) ---
const getStoredPortfolio = () => {
    const portfolio = localStorage.getItem('crowdfundcine-portfolio');
    return portfolio ? JSON.parse(portfolio) : [];
};

export const getInvestorPortfolio = (userId) => {
    return new Promise((resolve) => {
        const userPortfolio = getStoredPortfolio().filter(item => item.userId === userId);
        resolve(userPortfolio);
    });
};