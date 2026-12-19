import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Redirects already signed-in users straight to /today instead of showing Login/Sign Up
export const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoggedin, isCheckingAuth } = useAuth();

  if (isCheckingAuth) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p>Checking your session...</p>
      </div>
    );
  }

  if (isLoggedin) {
    return <Navigate to="/today" replace />;
  }

  return <>{children}</>;
};
