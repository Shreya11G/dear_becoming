import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import { PlannerProvider } from './context/PlannerContext';
import { ProtectedRoute } from './components/Auth/ProtectedRoute';
import { PublicRoute } from './components/Auth/PublicRoute';
import { DiaryLayout } from './components/Layout/DiaryLayout';

import { LoginPage } from './pages/Auth/LoginPage';
import { SignupPage } from './pages/Auth/SignupPage';
import { ResetPasswordPage } from './pages/Auth/ResetPasswordPage';
import { EmailVerifyPage } from './pages/Auth/EmailVerifyPage';
import { TodayPage } from './pages/Today/TodayPage';
import { PlannerPage } from './pages/Planner/PlannerPage';
import { DiaryPage } from './pages/Diary/DiaryPage';
import { GraphsPage } from './pages/Graphs/GraphsPage';
import { YearViewPage } from './pages/YearView/YearViewPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PlannerProvider>
          <ToastContainer
            position="top-center"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            pauseOnHover
          />

          <Routes>
            {/* Public Auth Routes */}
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

            {/* Protected Email Verification OTP */}
            <Route
              path="/email-verify"
              element={
                <ProtectedRoute>
                  <EmailVerifyPage />
                </ProtectedRoute>
              }
            />

            {/* Protected Dear Becoming Workspace */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DiaryLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/today" replace />} />
              <Route path="today" element={<TodayPage />} />
              <Route path="planner" element={<PlannerPage />} />
              <Route path="diary" element={<DiaryPage />} />
              <Route path="graphs" element={<GraphsPage />} />
              <Route path="year" element={<YearViewPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/today" replace />} />
          </Routes>
        </PlannerProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;