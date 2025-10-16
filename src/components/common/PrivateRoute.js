import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// The roles prop is now optional
const PrivateRoute = ({ children, roles }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    // If not logged in, redirect to login, but remember where they came from
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If roles are specified and the user's role is not included, redirect to home
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  // If all checks pass, render the child component
  return children;
};

export default PrivateRoute;