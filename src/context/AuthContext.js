import React, { createContext, useState, useContext } from 'react';
import { loginUser } from '../api/mockApi';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
        const storedUser = localStorage.getItem('crowdfundcine-user');
        return storedUser ? JSON.parse(storedUser) : null;
    } catch {
        return null;
    }
  });

  const login = async (email, password) => {
    const userData = await loginUser(email, password);
    setUser(userData);
    localStorage.setItem('crowdfundcine-user', JSON.stringify(userData));
    return userData;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('crowdfundcine-user');
  };
  
  const updateUser = (newUserData) => {
    setUser(newUserData);
    localStorage.setItem('crowdfundcine-user', JSON.stringify(newUserData));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider> // <-- FIX: Removed the hyphen here
  );
};

export const useAuth = () => useContext(AuthContext);