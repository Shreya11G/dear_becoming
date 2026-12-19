import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LogOut,
  Palette,
  ShieldCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getAvatarOption, isDataUrlImage } from '../../constants/avatars.constants';

interface ProfileDropdownProps {
  onCloseMenu: () => void;
  onOpenCustomize: () => void;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  onCloseMenu,
  onOpenCustomize,
}) => {
  const navigate = useNavigate();
  const { userData, logout, sendVerificationOtp } = useAuth();
  const [sendingOtp, setSendingOtp] = useState(false);

  const avatar = userData?.avatar || 'teddy';
  const preset = getAvatarOption(avatar);
  const PresetIcon = preset.Icon;
  const hasPhoto = isDataUrlImage(avatar);

  // Request a 6-digit email verification OTP and route to /email-verify
  const handleVerifyEmail = async () => {
    if (sendingOtp) return;
    setSendingOtp(true);
    try {
      const ok = await sendVerificationOtp();
      onCloseMenu();
      if (ok) navigate('/email-verify');
    } finally {
      setSendingOtp(false);
    }
  };

  // Clear session cookie and return to /login
  const handleLogout = async () => {
    onCloseMenu();
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="profile-dropdown" role="menu">
      {/* User Summary Card */}
      <div className="dropdown-user-card">
        <div
          className="cute-dp-ring"
          style={
            hasPhoto
              ? undefined
              : {
                  backgroundColor: preset.bg,
                  borderColor: preset.ring,
                  color: preset.iconColor,
                }
          }
        >
          {hasPhoto ? (
            <img src={avatar} alt="User profile" />
          ) : (
            <PresetIcon size={18} strokeWidth={2.2} />
          )}
        </div>

        <div className="dropdown-user-info">
          <div className="dropdown-user-name">{userData?.name}</div>
          <div className="dropdown-user-email">{userData?.email}</div>
          <span
            className={`verified-badge ${
              userData?.isAccountVerified ? 'ok' : 'pending'
            }`}
          >
            {userData?.isAccountVerified ? (
              <>
                <CheckCircle2 size={11} />
                <span>Email Verified</span>
              </>
            ) : (
              <>
                <AlertCircle size={11} />
                <span>Unverified Email</span>
              </>
            )}
          </span>
        </div>
      </div>

      {/* Action Items */}
      <div className="dropdown-menu-list">
        <button
          type="button"
          role="menuitem"
          className="dropdown-item"
          onClick={() => {
            onCloseMenu();
            onOpenCustomize();
          }}
        >
          <Palette size={15} />
          <span>Customize DP &amp; Name</span>
        </button>

        {!userData?.isAccountVerified && (
          <button
            type="button"
            role="menuitem"
            className="dropdown-item verify-highlight"
            onClick={handleVerifyEmail}
            disabled={sendingOtp}
          >
            <ShieldCheck size={15} />
            <span>{sendingOtp ? 'Sending OTP...' : 'Verify Email (OTP)'}</span>
          </button>
        )}

        <button
          type="button"
          role="menuitem"
          className="dropdown-item"
          onClick={() => {
            onCloseMenu();
            navigate('/reset-password');
          }}
        >
          <KeyRound size={15} />
          <span>Reset Password</span>
        </button>

        <button
          type="button"
          role="menuitem"
          className="dropdown-item danger"
          onClick={handleLogout}
        >
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};