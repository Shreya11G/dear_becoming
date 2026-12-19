import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookHeart,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Loader2,
} from 'lucide-react';
import {
  MAX_YEAR,
  MIN_YEAR,
  MONTH_NAMES,
  SELECTABLE_YEARS,
} from '../../constants/dates.constants';
import { useAuth } from '../../context/AuthContext';
import { usePlanner } from '../../context/PlannerContext';
import { getFirstName } from '../../utils/validators';
import {
  getAvatarOption,
  isDataUrlImage,
} from '../../constants/avatars.constants';
import { ProfileDropdown } from './ProfileDropdown';
import { ProfileModal } from './ProfileModal';
import './Header.css';

export const Header: React.FC = () => {
  const { userData } = useAuth();
  const {
    diaryTitle,
    saveStatus,
    selectedMonth,
    selectedYear,
    setSelectedMonth,
    setSelectedYear,
    goToPrevMonth,
    goToNextMonth,
    updateDiaryTitle,
    finalizeDiaryTitle,
  } = usePlanner();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Close profile dropdown on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const avatar = userData?.avatar || 'teddy';
  const preset = getAvatarOption(avatar);
  const PresetIcon = preset.Icon;
  const hasPhoto = isDataUrlImage(avatar);
  const firstName = getFirstName(userData?.name);

  const atMinDate = selectedYear === MIN_YEAR && selectedMonth === 0;
  const atMaxDate = selectedYear === MAX_YEAR && selectedMonth === 11;

  return (
    <>
      <header className="diary-header">
        {/* Left: Brand Icon & Editable Dear Becoming Title */}
        <div className="header-left">
          <div className="header-logo-badge" aria-hidden="true">
            <BookHeart size={22} strokeWidth={2.2} />
          </div>

          <div className="header-title-wrap">
            <input
              type="text"
              className="header-title-input"
              aria-label="Journal Title"
              value={diaryTitle}
              placeholder="Dear Becoming"
              maxLength={60}
              onChange={(e) => updateDiaryTitle(e.target.value)}
              onBlur={finalizeDiaryTitle}
            />
            <span className={`header-save-pill ${saveStatus}`}>
              {saveStatus === 'saving' && (
                <>
                  <Loader2 size={12} className="spin-icon" />
                  <span>Syncing changes...</span>
                </>
              )}
              {saveStatus === 'saved' && (
                <>
                  <CheckCircle2 size={12} />
                  <span>All changes synced</span>
                </>
              )}
              {saveStatus === 'error' && (
                <>
                  <AlertCircle size={12} />
                  <span>Sync failed</span>
                </>
              )}
              {saveStatus === 'idle' && (
                <>
                  <Cloud size={12} />
                  <span>All changes synced</span>
                </>
              )}
            </span>
          </div>
        </div>

        {/* Center: Month & Year Navigation */}
        <div className="header-center-controls">
          <button
            type="button"
            className="month-nav-btn"
            onClick={goToPrevMonth}
            disabled={atMinDate}
            aria-label="Previous month"
          >
            <ChevronLeft size={16} />
          </button>

          <select
            className="header-select"
            aria-label="Select month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
          >
            {MONTH_NAMES.map((monthLabel, index) => (
              <option key={monthLabel} value={index}>
                {monthLabel}
              </option>
            ))}
          </select>

          <select
            className="header-select"
            aria-label="Select year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
          >
            {SELECTABLE_YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="month-nav-btn"
            onClick={goToNextMonth}
            disabled={atMaxDate}
            aria-label="Next month"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Right: Cute Top-Right DP & Name Pill */}
        <div className="header-profile-wrapper" ref={dropdownRef}>
          <button
            type="button"
            className="cute-profile-pill"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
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
                <img src={avatar} alt={`${firstName} profile`} />
              ) : (
                <PresetIcon size={18} strokeWidth={2.2} />
              )}

              {/* Verified / Unverified Status Indicator */}
              <span
                className={`cute-dp-status-dot ${
                  userData?.isAccountVerified ? 'verified' : 'unverified'
                }`}
                title={
                  userData?.isAccountVerified
                    ? 'Email verified'
                    : 'Email not verified yet'
                }
              >
                {userData?.isAccountVerified ? (
                  <Check size={9} strokeWidth={3} />
                ) : (
                  <AlertCircle size={9} strokeWidth={3} />
                )}
              </span>
            </div>

            <div className="cute-profile-name-col">
              <span className="cute-profile-greeting">Hello,</span>
              <span className="cute-profile-name">{firstName}</span>
            </div>

            <ChevronDown
              size={14}
              className={`cute-profile-caret ${menuOpen ? 'open' : ''}`}
            />
          </button>

          {menuOpen && (
            <ProfileDropdown
              onCloseMenu={() => setMenuOpen(false)}
              onOpenCustomize={() => setProfileModalOpen(true)}
            />
          )}
        </div>
      </header>

      {profileModalOpen && (
        <ProfileModal onClose={() => setProfileModalOpen(false)} />
      )}
    </>
  );
};