import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ArrowLeft, Eye, EyeOff, KeyRound, Lock, Mail } from 'lucide-react';
import { AuthCardLayout } from '../../components/Auth/AuthCardLayout';
import { OtpInputGrid } from '../../components/Auth/OtpInputGrid';
import { APP_NAME } from '../../constants/dates.constants';
import { authService } from '../../services/authService';
import { isValidEmail, isValidPassword } from '../../utils/validators';
import './AuthPages.css';

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Request 6-digit password reset OTP via email
  const handleSendOtp = async (e?: React.SyntheticEvent) => {
    e?.preventDefault();
    if (!isValidEmail(email)) {
      toast.error('Please enter a valid registered email.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.sendResetOtp(email.trim());
      if (res.success) {
        toast.success(res.message || 'Password reset OTP sent to your email.');
        setOtpDigits(['', '', '', '', '', '']);
        setStep(2);
      } else {
        toast.error(res.message || 'Could not send reset OTP.');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to send reset OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  // Step 2: Confirm all 6 digits are entered before advancing to Step 3
  const handleConfirmOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpDigits.join('').length !== 6) {
      toast.error('Please enter all 6 digits of your OTP.');
      return;
    }
    setStep(3);
  };

  // Step 3: Submit email + OTP + new password to backend
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPassword(newPassword)) {
      toast.error('New password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.resetPassword({
        email: email.trim(),
        otp: otpDigits.join(''),
        newPassword,
      });
      if (res.success) {
        toast.success(res.message || 'Password updated successfully! Please sign in.');
        navigate('/login', { replace: true });
      } else {
        toast.error(res.message || 'Could not reset password.');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Password reset failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const titleByStep =
    step === 1 ? 'Reset Password' : step === 2 ? 'Enter Reset OTP' : 'Choose New Password';

  const subtitleByStep =
    step === 1
      ? 'Enter your registered email to receive a 6-digit OTP'
      : step === 2
        ? `Enter the 6-digit verification code sent to ${email}`
        : `Pick a new password for your ${APP_NAME} account`;

  return (
    <AuthCardLayout icon={<KeyRound size={28} />} title={titleByStep} subtitle={subtitleByStep}>
      {/* 3-Step Pill Indicator */}
      <div className="reset-steps" aria-label="Reset Password Steps">
        <span className={`reset-step-pill ${step === 1 ? 'active' : 'done'}`}>1. Email</span>
        <span className={`reset-step-pill ${step === 2 ? 'active' : step > 2 ? 'done' : ''}`}>
          2. OTP
        </span>
        <span className={`reset-step-pill ${step === 3 ? 'active' : ''}`}>3. Password</span>
      </div>

      {/* Step 1 Form */}
      {step === 1 && (
        <form className="auth-form" onSubmit={handleSendOtp}>
          <div className="auth-input-wrap">
            <Mail size={17} className="auth-input-icon" aria-hidden="true" />
            <input
              type="email"
              className="auth-input"
              placeholder="Registered email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <button type="submit" className="btn-primary auth-submit-btn" disabled={submitting}>
            {submitting ? 'Sending OTP...' : 'Send Reset OTP'}
          </button>
        </form>
      )}

      {/* Step 2 Form */}
      {step === 2 && (
        <form className="auth-form" onSubmit={handleConfirmOtp}>
          <OtpInputGrid
            value={otpDigits}
            onChange={setOtpDigits}
            ariaLabelPrefix="Reset OTP digit"
          />

          <button type="submit" className="btn-primary auth-submit-btn">
            Continue
          </button>

          <div className="auth-secondary-row">
            <button type="button" className="auth-muted-link" onClick={() => setStep(1)}>
              <ArrowLeft size={14} /> Change email
            </button>
            <button
              type="button"
              className="auth-link-btn"
              disabled={submitting}
              onClick={handleSendOtp}
            >
              Resend OTP
            </button>
          </div>
        </form>
      )}

      {/* Step 3 Form */}
      {step === 3 && (
        <form className="auth-form" onSubmit={handleResetPassword}>
          <div className="auth-input-wrap">
            <Lock size={17} className="auth-input-icon" aria-hidden="true" />
            <input
              type={showPassword ? 'text' : 'password'}
              className="auth-input"
              placeholder="New password (min 6 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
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
            {submitting ? 'Updating password...' : 'Update Password'}
          </button>

          <div className="auth-secondary-row">
            <button type="button" className="auth-muted-link" onClick={() => setStep(2)}>
              <ArrowLeft size={14} /> Edit OTP
            </button>
          </div>
        </form>
      )}

      <p className="auth-footer">
        Remembered your password?{' '}
        <button type="button" className="auth-footer-link" onClick={() => navigate('/login')}>
          Back to Sign In
        </button>
      </p>
    </AuthCardLayout>
  );
};
