import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!user) return "/";
    switch (user.role) {
        case 'INVESTOR': return '/investor-dashboard';
        case 'PRODUCER': return '/producer-dashboard';
        case 'ADMIN': return '/admin-dashboard';
        default: return '/';
    }
  }

  return (
    <header>
      <Link  className="logo">CineShare</Link>
      <nav>
        {user ? (
          <>
            <img src={user.pfp_url || 'https://cdn.staticneo.com/w/naruto/Nprofile2.jpg'} alt="pfp" className="header-pfp" />
            <span className="user-welcome">Welcome, {user.name}!</span>
            <Link to={getDashboardLink()}>Dashboard</Link>
            <Link to="/profile">Profile</Link>
            <button onClick={handleLogout} className="logout-button">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            {/* --- FIX: Made the Sign Up link look like a button --- */}
            <Link to="/signup" className="btn btn-primary">Sign Up</Link>
          </>
        )}
      </nav>
    </header>
  );
};

export default Header;