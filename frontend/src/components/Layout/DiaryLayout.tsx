import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart2,
  BookHeart,
  CalendarDays,
  CalendarPlus,
  ListChecks,
  Mail,
  RefreshCw,
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usePlanner } from '../../context/PlannerContext';
import { Header } from '../Header/Header';
import './DiaryLayout.css';

export const DiaryLayout: React.FC = () => {
  const navigate = useNavigate();
  const { userData, sendVerificationOtp } = useAuth();
  const {
    isLoading,
    loadError,
    retryLoad,
    todayScheduledDoneCount,
    todayScheduledTotalCount,
  } = usePlanner();

  const [dismissedVerify, setDismissedVerify] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);

  const handleQuickVerify = async () => {
    if (sendingOtp) return;
    setSendingOtp(true);
    try {
      const ok = await sendVerificationOtp();
      if (ok) navigate('/email-verify');
    } finally {
      setSendingOtp(false);
    }
  };

  return (
    <div className="diary-shell">
      <Header />

      {/* Dismissible banner for unverified accounts */}
      {userData && !userData.isAccountVerified && !dismissedVerify && (
        <div className="verify-banner" role="status">
          <div className="verify-banner-text">
            <Mail size={16} />
            <span>
              Your email <strong>{userData.email}</strong> isn&apos;t verified yet. Verify it to
              protect your account.
            </span>
          </div>
          <div className="verify-banner-actions">
            <button
              type="button"
              className="cute-btn-soft"
              onClick={handleQuickVerify}
              disabled={sendingOtp}
            >
              {sendingOtp ? 'Sending...' : 'Verify Now'}
            </button>
            <button
              type="button"
              className="verify-later-btn"
              onClick={() => setDismissedVerify(true)}
            >
              Later
            </button>
          </div>
        </div>
      )}

      {/* Sync error alert with retry */}
      {loadError && (
        <div className="error-banner" role="alert">
          <div className="error-banner-text">
            <AlertTriangle size={16} />
            <span>Could not sync your journal: {loadError}</span>
          </div>
          <button type="button" className="cute-btn-soft" onClick={retryLoad}>
            <RefreshCw size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />
            Retry
          </button>
        </div>
      )}

      {/* 5 Main Navigation Tabs */}
      <nav className="diary-nav" aria-label="Dear Becoming Navigation">
        <NavLink
          to="/today"
          className={({ isActive }) => `diary-nav-tab ${isActive ? 'active' : ''}`}
        >
          <ListChecks size={16} />
          <span>Today</span>
          <span className="nav-progress-badge">
            {todayScheduledDoneCount}/{todayScheduledTotalCount}
          </span>
        </NavLink>

        <NavLink
          to="/planner"
          className={({ isActive }) => `diary-nav-tab ${isActive ? 'active' : ''}`}
        >
          <CalendarPlus size={16} />
          <span>+ Planner</span>
        </NavLink>

        <NavLink
          to="/diary"
          className={({ isActive }) => `diary-nav-tab ${isActive ? 'active' : ''}`}
        >
          <BookHeart size={16} />
          <span>Dear Diary</span>
        </NavLink>

        <NavLink
          to="/graphs"
          className={({ isActive }) => `diary-nav-tab ${isActive ? 'active' : ''}`}
        >
          <BarChart2 size={16} />
          <span>Graphs</span>
        </NavLink>

        <NavLink
          to="/year"
          className={({ isActive }) => `diary-nav-tab ${isActive ? 'active' : ''}`}
        >
          <CalendarDays size={16} />
          <span>Year View</span>
        </NavLink>
      </nav>

      {/* Active Page Outlet */}
      <main>
        {isLoading ? (
          <div className="cute-card diary-loading-card">
            <div className="loading-spinner" />
            <p>Opening your Dear Becoming pages...</p>
          </div>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  );
};