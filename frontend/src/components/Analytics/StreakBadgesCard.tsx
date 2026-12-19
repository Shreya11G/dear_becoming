import React from 'react';
import { Award, Crown, Lock, Sparkles, Trophy } from 'lucide-react';
import { usePlanner } from '../../context/PlannerContext';
import './StreakBadgesCard.css';

export const StreakBadgesCard: React.FC = () => {
  const { selectedYear, badges, monthBadges, yearBadgeStatus } = usePlanner();

  const yearPct =
    yearBadgeStatus.totalDays > 0
      ? Math.round((yearBadgeStatus.completedDays / yearBadgeStatus.totalDays) * 100)
      : 0;

  return (
    <section className="cute-card badges-card" aria-label="Streak Badges">
      <div className="badges-header">
        <div>
          <div className="badges-title-wrap">
            <Trophy size={21} />
            <h2 className="badges-title">Streak Badges &middot; {selectedYear}</h2>
          </div>
          <p className="badges-subtitle">
            Complete 100% of scheduled tasks every day of a month or year to unlock permanent badges.
          </p>
        </div>

        <span className="badges-count-pill">
          <Sparkles size={13} />
          <span>{badges.length} Total Unlocked</span>
        </span>
      </div>

      {/* Yearly Streak Badge */}
      <div className={`year-badge-banner ${yearBadgeStatus.unlocked ? 'unlocked' : ''}`}>
        <div className="year-badge-info">
          <div className="year-badge-icon">
            {yearBadgeStatus.unlocked ? <Crown size={22} /> : <Trophy size={22} />}
          </div>
          <div>
            <div className="year-badge-name">{yearBadgeStatus.label} Full-Year Batch</div>
            <div className="year-badge-desc">
              {yearBadgeStatus.unlocked
                ? `Unlocked! You completed every day in ${yearBadgeStatus.label}.`
                : `Complete all ${yearBadgeStatus.totalDays} days of ${yearBadgeStatus.label} at 100% to unlock.`}
            </div>
          </div>
        </div>

        <div className="year-badge-progress-wrap">
          <div className="year-badge-progress-meta">
            <span>{yearBadgeStatus.unlocked ? 'Unlocked' : 'Year Progress'}</span>
            <span>
              {yearBadgeStatus.completedDays}/{yearBadgeStatus.totalDays} days ({yearPct}%)
            </span>
          </div>
          <div className="year-badge-track">
            <div
              className={`year-badge-fill ${yearBadgeStatus.unlocked ? 'unlocked' : ''}`}
              style={{ width: `${yearBadgeStatus.unlocked ? 100 : yearPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 12 Monthly Badges */}
      <div className="month-badges-grid">
        {monthBadges.map((mb) => {
          const pct = mb.totalDays > 0 ? Math.round((mb.completedDays / mb.totalDays) * 100) : 0;
          return (
            <div
              key={mb.badgeKey}
              className={`month-badge-card ${mb.unlocked ? 'unlocked' : ''}`}
            >
              <div className="month-badge-top">
                <span className="month-badge-label">{mb.label}</span>
                <span className="month-badge-pill">
                  {mb.unlocked ? (
                    <>
                      <Award size={11} />
                      <span>Unlocked</span>
                    </>
                  ) : (
                    <>
                      <Lock size={11} />
                      <span>
                        {mb.completedDays}/{mb.totalDays}
                      </span>
                    </>
                  )}
                </span>
              </div>

              <div className="month-badge-bar">
                <div
                  className="month-badge-bar-fill"
                  style={{ width: `${mb.unlocked ? 100 : pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Saved Trophy Shelf across all years */}
      {badges.length > 0 && (
        <div className="badges-shelf">
          <div className="badges-shelf-title">Your Unlocked Batches (Saved Forever)</div>
          <div className="badges-shelf-pills">
            {badges.map((badge) => (
              <span
                key={badge.badgeKey}
                className={`earned-badge-pill ${badge.badgeType}`}
              >
                {badge.badgeType === 'yearly' ? <Crown size={13} /> : <Award size={13} />}
                <span>
                  {badge.label} {badge.badgeType === 'yearly' ? 'Year Batch' : 'Batch'}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
