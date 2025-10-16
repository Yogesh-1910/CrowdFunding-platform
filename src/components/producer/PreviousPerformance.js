import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const PreviousPerformance = () => {
    const { user } = useAuth();
    const [performances, setPerformances] = useState([]);
    const [formData, setFormData] = useState({ project_name: '', project_budget: '', box_office_collection: '' });
    const [editingId, setEditingId] = useState(null);

    // Fetch data when component mounts
    useEffect(() => {
        if (user) {
            axios.get(`${API_URL}/performance/${user.id}`)
                .then(res => setPerformances(res.data))
                .catch(console.error);
        }
    }, [user]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const performanceData = { ...formData, producer_id: user.id };

        if (editingId) {
            // Update existing record
            const { data } = await axios.put(`${API_URL}/performance/${editingId}`, performanceData);
            setPerformances(performances.map(p => p.id === editingId ? data : p));
        } else {
            // Add new record
            const { data } = await axios.post(`${API_URL}/performance`, performanceData);
            setPerformances([data, ...performances]);
        }
        resetForm();
    };

    const handleEdit = (performance) => {
        setEditingId(performance.id);
        setFormData({
            project_name: performance.project_name,
            project_budget: performance.project_budget,
            box_office_collection: performance.box_office_collection,
        });
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this record?")) {
            await axios.delete(`${API_URL}/performance/${id}`);
            setPerformances(performances.filter(p => p.id !== id));
        }
    };

    const resetForm = () => {
        setFormData({ project_name: '', project_budget: '', box_office_collection: '' });
        setEditingId(null);
    };

    return (
        <div className="my-projects-section" style={{ marginTop: '40px' }}>
            <h3>Previous Performance</h3>
            {/* Form for Adding/Editing */}
            <form onSubmit={handleSubmit} className="create-listing-form">
                <div className="form-grid">
                    <input name="project_name" value={formData.project_name} onChange={handleChange} placeholder="Project Name" required />
                    <input name="project_budget" type="number" value={formData.project_budget} onChange={handleChange} placeholder="Project Budget (Rs)" required />
                    <input name="box_office_collection" type="number" value={formData.box_office_collection} onChange={handleChange} placeholder="Box Office Collection (Rs)" required />
                </div>
                <div className="form-actions">
                    <button type="submit" className="btn btn-primary">{editingId ? 'Update Record' : 'Add Record'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="btn-cancel">Cancel</button>}
                </div>
            </form>

            {/* Table of Existing Records */}
            <table className="portfolio-table">
                <thead>
                    <tr>
                        <th>Project Name</th>
                        <th>Project Budget</th>
                        <th>Box Office Collection</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {performances.map(p => (
                        <tr key={p.id}>
                            <td>{p.project_name}</td>
                            <td>${Number(p.project_budget).toLocaleString()}</td>
                            <td>${Number(p.box_office_collection).toLocaleString()}</td>
                            <td>
                                <div className="card-actions" style={{ borderTop: 'none', marginTop: 0 }}>
                                    <button onClick={() => handleEdit(p)} className="btn-edit">Edit</button>
                                    <button onClick={() => handleDelete(p.id)} className="btn-remove">Remove</button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default PreviousPerformance;