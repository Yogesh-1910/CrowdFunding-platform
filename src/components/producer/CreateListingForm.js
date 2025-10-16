import React, { useState, useEffect, useContext } from 'react';
import { ProjectContext } from '../../context/ProjectContext';
import { useAuth } from '../../context/AuthContext';
import { createProject, updateProject } from '../../api/mockApi';

const CreateListingForm = ({ projectToEdit, onFinishedEditing }) => {
  const { refreshProjects } = useContext(ProjectContext);
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    category: 'movie',
    synopsis: '',
    budget_total: '',
    shortage_amount: '',
    stock_price: '',
    background_image_url: '',
  });

  const isEditMode = projectToEdit !== null;

  useEffect(() => {
    if (isEditMode) {
      setFormData(projectToEdit);
    } else {
      setFormData({
        title: '', category: 'movie', synopsis: '', budget_total: '',
        shortage_amount: '', stock_price: '', background_image_url: '',
      });
    }
  }, [projectToEdit, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    if (isEditMode) {
      await updateProject(projectToEdit.id, formData);
    } else {
      await createProject({ ...formData, producer_id: user.id });
    }
    
    await refreshProjects();
    onFinishedEditing(); // Resets the form and dashboard state
  };

  return (
    <div className="create-listing-form">
      <h3>{isEditMode ? 'Edit Listing' : 'Create a New Listing'}</h3>
      <form onSubmit={handleSubmit}>
        {/* --- THIS IS THE RESTORED DETAILED FORM LAYOUT --- */}
        <div className="form-grid">
          <input name="title" value={formData.title} onChange={handleChange} placeholder="Project Title" required />
          <select name="category" value={formData.category} onChange={handleChange}>
            <option value="movie">Movie</option>
            <option value="series">Web Series</option>
            <option value="anime">Anime</option>
          </select>
          <input name="budget_total" type="number" value={formData.budget_total} onChange={handleChange} placeholder="Total Budget (Rs)" required />
          <input name="shortage_amount" type="number" value={formData.shortage_amount} onChange={handleChange} placeholder="Required Amount (Rs)" required />
          <input name="stock_price" type="number" value={formData.stock_price} onChange={handleChange} placeholder="Price Per Stock (Rs)" required />
          <input name="background_image_url" value={formData.background_image_url} onChange={handleChange} placeholder="Paste a direct image URL here..." required />
        </div>
        <textarea name="synopsis" value={formData.synopsis} onChange={handleChange} placeholder="Project Synopsis..." required />
        {/* -------------------------------------------------- */}
        
        <div className="form-actions">
            <button type="submit" className="btn btn-primary">
                {isEditMode ? 'Save Changes' : 'Create Project'}
            </button>
            {isEditMode && (
                <button type="button" onClick={onFinishedEditing} className="btn btn-cancel">
                    Cancel
                </button>
            )}
        </div>
      </form>
    </div>
  );
};

export default CreateListingForm;