import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ProducerDashboard from './pages/ProducerDashboard';
import InvestorDashboard from './pages/InvestorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ProjectDetailsPage from './pages/ProjectDetailsPage';
import ProfilePage from './pages/ProfilePage';
import PrivateRoute from './components/common/PrivateRoute';

const AppRoutes = () => {
  return (
    <Routes>
      {/* --- Public Routes --- */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/project/:id" element={<ProjectDetailsPage />} />

      {/* --- Private, Role-Specific Routes --- */}
      <Route
        path="/producer-dashboard"
        element={<PrivateRoute roles={['PRODUCER']}><ProducerDashboard /></PrivateRoute>}
      />
      <Route
        path="/investor-dashboard"
        element={<PrivateRoute roles={['INVESTOR']}><InvestorDashboard /></PrivateRoute>}
      />
      <Route
        path="/admin-dashboard"
        element={<PrivateRoute roles={['ADMIN']}><AdminDashboard /></PrivateRoute>}
      />

      {/* --- FIX: Correctly structured Private Route for the Profile Page --- */}
      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <ProfilePage />
          </PrivateRoute>
        }
      />
    </Routes>
  );
};

export default AppRoutes;