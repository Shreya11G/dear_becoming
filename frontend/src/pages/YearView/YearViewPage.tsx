import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DayInspector } from '../../components/Analytics/DayInspector';
import { StreakBadgesCard } from '../../components/Analytics/StreakBadgesCard';
import { MAX_YEAR, MIN_YEAR, SHORT_MONTH_NAMES } from '../../constants/dates.constants';
import { usePlanner } from '../../context/PlannerContext';
import {
  formatDateKey,
  getDaysInMonth,
  getFirstDayOfMonth,
  parseDateKey,
} from '../../utils/dateUtils';
import { hasDiaryContent, isDayStreakComplete } from '../../utils/streakUtils';
import './YearViewPage.css';

export const YearViewPage: React.FC = () => {
  const {
    selectedYear,
    setSelectedYear,
    tasks,
    completions,
    diaryEntries,
    todayKey,
  } = usePlanner();

  const defaultDayKey = useMemo(() => {
    const todayDate = parseDateKey(todayKey);
    if (todayDate.getFullYear() === selectedYear) return todayKey;
    return formatDateKey(selectedYear, 0, 1);
  }, [selectedYear, todayKey]);

  const [selectedDayKey, setSelectedDayKey] = useState<string>(defaultDayKey);

  const activeInspectedKey = selectedDayKey.startsWith(`${selectedYear}-`)
    ? selectedDayKey
    : defaultDayKey;

  const yearSummary = useMemo(() => {
    let tasksCompleted = 0;
    let streakDays = 0;
    let diaryPages = 0;

    for (let m = 0; m < 12; m++) {
      const days = getDaysInMonth(selectedYear, m);
      for (let d = 1; d <= days; d++) {
        const key = formatDateKey(selectedYear, m, d);
        const doneCount = (completions[key] || []).length;
        tasksCompleted += doneCount;
        if (isDayStreakComplete(key, tasks, completions, todayKey)) {
          streakDays += 1;
        }
        if (hasDiaryContent(diaryEntries[key])) {
          diaryPages += 1;
        }
      }
    }

    return { tasksCompleted, streakDays, diaryPages };
  }, [selectedYear, completions, tasks, diaryEntries, todayKey]);

  return (
    <div className="year-stack">
      <section className="cute-card year-card">
        <div className="year-header">
          <h1 className="year-title">{selectedYear} &middot; Year in Pixels</h1>

          <div className="year-switcher">
            <button
              type="button"
              className="cute-btn-soft"
              disabled={selectedYear <= MIN_YEAR}
              onClick={() => setSelectedYear(selectedYear - 1)}
            >
              <ChevronLeft size={15} />
              <span>{Math.max(MIN_YEAR, selectedYear - 1)}</span>
            </button>

            <button
              type="button"
              className="cute-btn-soft"
              disabled={selectedYear >= MAX_YEAR}
              onClick={() => setSelectedYear(selectedYear + 1)}
            >
              <span>{Math.min(MAX_YEAR, selectedYear + 1)}</span>
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        {/* 3 Summary Stat Cards */}
        <div className="year-stats-row">
          <div className="year-stat-card pink">
            <span className="year-stat-num">{yearSummary.tasksCompleted}</span>
            <span className="year-stat-label">Tasks Completed</span>
          </div>

          <div className="year-stat-card mint">
            <span className="year-stat-num">{yearSummary.streakDays}</span>
            <span className="year-stat-label">100% Streak Days</span>
          </div>

          <div className="year-stat-card lavender">
            <span className="year-stat-num">{yearSummary.diaryPages}</span>
            <span className="year-stat-label">Diary Pages</span>
          </div>
        </div>

        {/* 12-Month Pixel Grid */}
        <div className="year-months-grid">
          {SHORT_MONTH_NAMES.map((monthLabel, monthIdx) => {
            const days = getDaysInMonth(selectedYear, monthIdx);
            const offset = getFirstDayOfMonth(selectedYear, monthIdx);

            return (
              <div key={monthLabel} className="year-month-box">
                <div className="year-month-name">{monthLabel}</div>
                <div className="year-pixels-grid">
                  {Array.from({ length: offset }).map((_, idx) => (
                    <div key={`blank-${idx}`} />
                  ))}

                  {Array.from({ length: days }, (_, idx) => {
                    const dayNum = idx + 1;
                    const dateKey = formatDateKey(selectedYear, monthIdx, dayNum);
                    const doneCount = (completions[dateKey] || []).length;
                    const isStreak = isDayStreakComplete(dateKey, tasks, completions, todayKey);
                    const isSelected = dateKey === activeInspectedKey;
                    const tooltip = `${dateKey}: ${doneCount} completed${
                      isStreak ? ' (100% Streak Day)' : ''
                    }`;

                    return (
                      <button
                        key={dateKey}
                        type="button"
                        title={tooltip}
                        aria-label={tooltip}
                        className={`year-pixel ${
                          isStreak ? 'streak' : doneCount > 0 ? 'partial' : ''
                        } ${isSelected ? 'selected' : ''}`}
                        onClick={() => setSelectedDayKey(dateKey)}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <StreakBadgesCard />

      <DayInspector dateKey={activeInspectedKey} />
    </div>
  );
};
