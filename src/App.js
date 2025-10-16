import React from 'react';
import { BrowserRouter as Router, useLocation } from 'react-router-dom';
import AppRoutes from './routes';
import { AuthProvider } from './context/AuthContext';
import { ProjectProvider } from './context/ProjectContext';
import Header from './components/common/Header';

function AppLayout() {
  const location = useLocation();
  // ✅ Check for ANY page that needs the full-screen hero layout
  const isFullScreenPage = ['/', '/login', '/signup'].includes(location.pathname);

  return (
    // Use a more descriptive class name
    <div className={isFullScreenPage ? 'app-container full-screen-layout' : 'app-container'}>
      <Header />
      <main>
        <AppRoutes />
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ProjectProvider>
          <AppLayout />
        </ProjectProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;