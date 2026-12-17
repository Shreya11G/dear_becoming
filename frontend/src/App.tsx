import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import { PlannerProvider } from './context/PlannerContext';
import { ProtectedRoute } from './components/Auth/ProtectedRoute';
import { PublicRoute } from './components/Auth/PublicRoute';

import { LoginPage } from './pages/Auth/LoginPage';
import { SignupPage } from './pages/Auth/SignupPage';
import { ResetPasswordPage } from './pages/Auth/ResetPasswordPage';
import { EmailVerifyPage } from './pages/Auth/EmailVerifyPage';

// Temporary placeholder until we build DiaryLayout & TodayPage in Parts 3-4
const TempWorkspacePlaceholder: React.FC = () => (
  <div className="loading-screen">
    <p>Dear Becoming workspace is coming next in Part 3.</p>
  </div>
);

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      {/* Global auth & planner state providers */}
      <AuthProvider>
        <PlannerProvider>
          {/* Global pastel toast notifications */}
          <ToastContainer
            position="top-center"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            pauseOnHover
          />

          <Routes>
            {/* Public Auth Routes (redirect to /today if already logged in) */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />
            <Route
              path="/signup"
              element={
                <PublicRoute>
                  <SignupPage />
                </PublicRoute>
              }
            />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Protected Email Verification OTP Route */}
            <Route
              path="/email-verify"
              element={
                <ProtectedRoute>
                  <EmailVerifyPage />
                </ProtectedRoute>
              }
            />

            {/* Protected App Routes (will be replaced with DiaryLayout + 5 pages in Parts 3-5) */}
            <Route
              path="/today"
              element={
                <ProtectedRoute>
                  <TempWorkspacePlaceholder />
                </ProtectedRoute>
              }
            />

            {/* Default & Fallback Redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </PlannerProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;