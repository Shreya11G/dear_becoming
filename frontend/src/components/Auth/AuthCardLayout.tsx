import React from 'react';
import { Flower2, Heart, Sparkles, Star } from 'lucide-react';
import { APP_NAME } from '../../constants/dates.constants';
import '../../pages/Auth/AuthPages.css';

interface AuthCardLayoutProps {
  icon: React.ReactNode;
  title: string;
  subtitle: React.ReactNode;
  children: React.ReactNode;
}

// Shared pastel stationery card used across Sign In, Sign Up, Reset Password, and Email Verify
export const AuthCardLayout: React.FC<AuthCardLayoutProps> = ({
  icon,
  title,
  subtitle,
  children,
}) => {
  return (
    <div className="auth-page">
      {/* Subtle floating Lucide accents */}
      <Flower2 className="auth-bg-icon pos-1" size={32} aria-hidden="true" />
      <Sparkles className="auth-bg-icon pos-2" size={28} aria-hidden="true" />
      <Heart className="auth-bg-icon pos-3" size={28} aria-hidden="true" />
      <Star className="auth-bg-icon pos-4" size={30} aria-hidden="true" />

      <div className="auth-card">
        <div className="auth-ribbon" />
        <div className="auth-card-body">
          <div className="auth-header">
            <div className="auth-badge" aria-hidden="true">
              {icon}
            </div>
            <span className="auth-brand-name">{APP_NAME}</span>
            <h1 className="auth-title">{title}</h1>
            <p className="auth-subtitle">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};