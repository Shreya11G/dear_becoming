import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Blocks unauthenticated visitors and redirects them to /login
export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoggedin, isCheckingAuth } = useAuth();

  if (isCheckingAuth) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p>Opening Dear Becoming...</p>
      </div>
    );
  }

  if (!isLoggedin) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};
