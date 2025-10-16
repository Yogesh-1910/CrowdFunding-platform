import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateUser as updateApiUser } from '../api/mockApi';
import Wallet from '../components/common/Wallet'; 

const ProfilePage = () => {
  const { user, updateUser: updateAuthUser } = useAuth(); // Get user and the context updater function
  const [name, setName] = useState('');
  const [pfpUrl, setPfpUrl] = useState('');
  const [message, setMessage] = useState('');

  // Populate form with user data when the component loads
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPfpUrl(user.pfp_url || '');
    }
  }, [user]);

  if (!user) {
    return <p className="container">Loading profile...</p>;
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
        const updatedUserData = { ...user, name, pfp_url: pfpUrl };
        const response = await updateApiUser(user.id, updatedUserData);
        updateAuthUser(response); // Update user state globally
        setMessage('Profile updated successfully!');
    } catch (error) {
        setMessage('Failed to update profile.');
    }
  };
  
  // --- NEW: Function to handle removing the photo ---
  const handleRemovePhoto = async () => {
    setMessage('');
    if (window.confirm("Are you sure you want to remove your profile photo?")) {
        try {
            const updatedUserData = { ...user, name, pfp_url: '' }; // Set URL to empty string
            const response = await updateApiUser(user.id, updatedUserData);
            updateAuthUser(response);
            setPfpUrl(''); // Clear the input field as well
            setMessage('Profile photo removed.');
        } catch (error) {
            setMessage('Failed to remove photo.');
        }
    }
  };

  return (
    <div className="container profile-container">
      <div className="profile-header">
        <img src={pfpUrl || 'https://cdn.staticneo.com/w/naruto/Nprofile2.jpg'} alt="Profile" className="profile-pfp" />
        <div className="profile-header-info">
            <h2>{user.name}</h2>
        </div>
      </div>

      {message && <div className="success-message">{message}</div>}
      
      <div className="profile-card">
        <h3>Edit Profile</h3>
        <form onSubmit={handleProfileUpdate}>
          <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="form-group">
              <label htmlFor="pfpUrl">Profile Picture URL</label>
              <input id="pfpUrl" type="text" value={pfpUrl} onChange={(e) => setPfpUrl(e.target.value)} placeholder="Paste an image link here..." />
          </div>
          <div className="profile-actions">
            <button type="submit" className="btn btn-primary">Save Changes</button>
            {/* --- NEW: Remove Photo Button --- */}
            {pfpUrl && (
                <button type="button" onClick={handleRemovePhoto} className="btn btn-danger">Remove Photo</button>
            )}
          </div>
        </form>
      </div>
      <Wallet/>
    </div>
  );
};

export default ProfilePage;