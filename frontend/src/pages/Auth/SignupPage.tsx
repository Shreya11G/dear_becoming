import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Sparkles, User } from 'lucide-react';
import { AuthCardLayout } from '../../components/Auth/AuthCardLayout';
import { useAuth } from '../../context/AuthContext';
import { isValidEmail, isValidPassword } from '../../utils/validators';
import './AuthPages.css';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!isValidPassword(password)) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const ok = await register(name.trim(), email.trim(), password);
      if (ok) {
        navigate('/today', { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCardLayout
      icon={<Sparkles size={28} />}
      title="Begin Your Journey"
      subtitle="Start your cozy space for daily tasks, notes & 100% streaks"
    >
      {/* Mode Switcher */}
      <div className="auth-tabs" role="tablist" aria-label="Authentication Mode">
        <button
          type="button"
          role="tab"
          aria-selected="false"
          className="auth-tab-btn"
          onClick={() => navigate('/login')}
        >
          Sign In
        </button>
        <button type="button" role="tab" aria-selected="true" className="auth-tab-btn active">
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
          <User size={17} className="auth-input-icon" aria-hidden="true" />
          <input
            type="text"
            className="auth-input"
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={50}
            autoComplete="name"
          />
        </div>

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
            placeholder="Create a password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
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

        <button type="submit" className="btn-primary auth-submit-btn" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="auth-footer">
        Already have an account?{' '}
        <button type="button" className="auth-footer-link" onClick={() => navigate('/login')}>
          Sign in here
        </button>
      </p>
    </AuthCardLayout>
  );
};
