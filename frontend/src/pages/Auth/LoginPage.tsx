import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookHeart, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { AuthCardLayout } from '../../components/Auth/AuthCardLayout';
import { APP_NAME } from '../../constants/dates.constants';
import { useAuth } from '../../context/AuthContext';
import { isValidEmail } from '../../utils/validators';
import './AuthPages.css';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!isValidEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const ok = await login(email.trim(), password);
      if (ok) {
        navigate('/today', { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCardLayout
      icon={<BookHeart size={28} />}
      title="Welcome Back"
      subtitle="Sign in to open your personal habits, streaks & diary pages"
    >
      {/* Mode Switcher */}
      <div className="auth-tabs" role="tablist" aria-label="Authentication Mode">
        <button type="button" role="tab" aria-selected="true" className="auth-tab-btn active">
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="false"
          className="auth-tab-btn"
          onClick={() => navigate('/signup')}
        >
          Sign Up
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        {errorMsg && (
          <div className="auth-error-text" role="alert">
            {errorMsg}
          </div>
        )}

        <div className="auth-input-wrap">
          <Mail size={17} className="auth-input-icon" aria-hidden="true" />
          <input
            type="email"
            className="auth-input"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </div>

        <div className="auth-input-wrap">
          <Lock size={17} className="auth-input-icon" aria-hidden="true" />
          <input
            type={showPassword ? 'text' : 'password'}
            className="auth-input"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          <button
            type="button"
            className="auth-eye-btn"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>

        <div className="auth-row-end">
          <button
            type="button"
            className="auth-link-btn"
            onClick={() => navigate('/reset-password')}
          >
            Forgot Password?
          </button>
        </div>

        <button type="submit" className="btn-primary auth-submit-btn" disabled={submitting}>
          {submitting ? 'Signing in...' : `Open ${APP_NAME}`}
        </button>
      </form>

      <p className="auth-footer">
        Don&apos;t have an account yet?{' '}
        <button type="button" className="auth-footer-link" onClick={() => navigate('/signup')}>
          Sign up
        </button>
      </p>
    </AuthCardLayout>
  );
};
