import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ArrowRight, RefreshCw, ShieldCheck } from 'lucide-react';
import { AuthCardLayout } from '../../components/Auth/AuthCardLayout';
import { OtpInputGrid } from '../../components/Auth/OtpInputGrid';
import { useAuth } from '../../context/AuthContext';
import './AuthPages.css';

export const EmailVerifyPage: React.FC = () => {
  const navigate = useNavigate();
  const { isLoggedin, userData, verifyEmailOtp, sendVerificationOtp } = useAuth();

  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  // Redirect automatically if account is already verified
  useEffect(() => {
    if (isLoggedin && userData?.isAccountVerified) {
      navigate('/today', { replace: true });
    }
  }, [isLoggedin, userData, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otp = otpDigits.join('');
    if (otp.length !== 6) {
      toast.error('Please enter the complete 6-digit OTP.');
      return;
    }

    setSubmitting(true);
    try {
      const ok = await verifyEmailOtp(otp);
      if (ok) {
        navigate('/today', { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resending) return;
    setResending(true);
    try {
      await sendVerificationOtp();
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthCardLayout
      icon={<ShieldCheck size={28} />}
      title="Verify Your Email"
      subtitle={
        <>
          Enter the 6-digit verification code sent to{' '}
          <strong>{userData?.email || 'your registered email'}</strong>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <OtpInputGrid
          value={otpDigits}
          onChange={setOtpDigits}
          ariaLabelPrefix="Verification OTP digit"
        />

        <button type="submit" className="btn-primary auth-submit-btn" disabled={submitting}>
          {submitting ? 'Verifying...' : 'Verify My Email'}
        </button>
      </form>

      <div className="auth-secondary-row">
        <button
          type="button"
          className="auth-link-btn"
          onClick={handleResend}
          disabled={resending}
        >
          <RefreshCw size={14} />
          {resending ? 'Sending...' : 'Resend OTP'}
        </button>

        <button type="button" className="auth-muted-link" onClick={() => navigate('/today')}>
          Back to Today <ArrowRight size={14} />
        </button>
      </div>
    </AuthCardLayout>
  );
};
