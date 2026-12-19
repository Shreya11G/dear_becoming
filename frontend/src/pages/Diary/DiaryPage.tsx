import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Lock, Pencil, Sparkles, Star } from 'lucide-react';
import { DIARY_MOODS } from '../../constants/colors.constants';
import { MONTH_NAMES, WEEKDAYS_SHORT } from '../../constants/dates.constants';
import { usePlanner } from '../../context/PlannerContext';
import type { DiaryEntry, DiaryMood } from '../../types/planner.types';
import {
  formatDateKey,
  formatPrettyDate,
  getDaysInMonth,
  getFirstDayOfMonth,
  parseDateKey,
} from '../../utils/dateUtils';
import { hasDiaryContent } from '../../utils/streakUtils';
import './DiaryPage.css';

const EMPTY_ENTRY: DiaryEntry = {
  mood: '',
  gratitude: '',
  highlight: '',
  content: '',
};

export const DiaryPage: React.FC = () => {
  const {
    selectedMonth,
    selectedYear,
    setSelectedMonth,
    setSelectedYear,
    todayKey,
    diaryEntries,
    saveDiaryEntry,
  } = usePlanner();

  const [activeDateKey, setActiveDateKey] = useState<string | null>(null);

  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
  const firstDayOffset = getFirstDayOfMonth(selectedYear, selectedMonth);

  const handleOpenToday = () => {
    const dt = parseDateKey(todayKey);
    setSelectedMonth(dt.getMonth());
    setSelectedYear(dt.getFullYear());
    setActiveDateKey(todayKey);
  };

  if (activeDateKey) {
    const isToday = activeDateKey === todayKey;
    const entry = diaryEntries[activeDateKey] || EMPTY_ENTRY;

    const updateTodayField = (patch: Partial<DiaryEntry>) => {
      if (!isToday) return;
      saveDiaryEntry(activeDateKey, { ...entry, ...patch });
    };

    return (
      <section className="cute-card diary-page-card">
        <div className="diary-top-row">
          <div>
            <h1 className="diary-script-title">
              Dear Diary &mdash; {formatPrettyDate(activeDateKey)}
            </h1>
            <p className="diary-subtitle">
              {isToday
                ? 'Your private page auto-saves as you write.'
                : 'Past and non-today pages are read-only memories.'}
            </p>
          </div>

          <div className="diary-sheet-badges">
            <span className={`diary-mode-badge ${isToday ? 'editing' : 'readonly'}`}>
              {isToday ? (
                <>
                  <Pencil size={13} />
                  <span>Today &mdash; Editing</span>
                </>
              ) : (
                <>
                  <Lock size={13} />
                  <span>Read-Only Memory</span>
                </>
              )}
            </span>

            <button
              type="button"
              className="cute-btn-soft"
              onClick={() => setActiveDateKey(null)}
            >
              <ArrowLeft size={14} />
              <span>Calendar</span>
            </button>
          </div>
        </div>

        {/* Mood Selector */}
        <div className="diary-mood-section">
          <span className="diary-field-label">How did today feel?</span>
          <div className="diary-mood-row" role="radiogroup" aria-label="Diary mood">
            {DIARY_MOODS.map((moodOption) => {
              const selected = entry.mood === moodOption.id;
              return (
                <button
                  key={moodOption.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={!isToday}
                  className={`diary-mood-btn ${selected ? 'selected' : ''}`}
                  style={selected ? { backgroundColor: moodOption.color } : undefined}
                  onClick={() =>
                    updateTodayField({
                      mood: (selected ? '' : moodOption.id) as DiaryMood,
                    })
                  }
                >
                  <Sparkles size={13} />
                  <span>{moodOption.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Gratitude & Highlight */}
        <div className="diary-prompts-grid">
          <div>
            <label className="diary-field-label" htmlFor="diary-gratitude">
              One thing I&apos;m grateful for
            </label>
            <input
              id="diary-gratitude"
              type="text"
              className="diary-prompt-input"
              readOnly={!isToday}
              value={isToday ? entry.gratitude : entry.gratitude || 'Nothing written.'}
              placeholder="A warm cup of tea, a kind message..."
              onChange={(e) => updateTodayField({ gratitude: e.target.value })}
            />
          </div>

          <div>
            <label className="diary-field-label" htmlFor="diary-highlight">
              Highlight of the day
            </label>
            <input
              id="diary-highlight"
              type="text"
              className="diary-prompt-input"
              readOnly={!isToday}
              value={isToday ? entry.highlight : entry.highlight || 'No highlight recorded.'}
              placeholder="What made you smile today?"
              onChange={(e) => updateTodayField({ highlight: e.target.value })}
            />
          </div>
        </div>

        {/* Lined Diary Notebook */}
        <div>
          <label className="diary-field-label" htmlFor="diary-content">
            Dear Becoming...
          </label>
          <textarea
            id="diary-content"
            className="diary-lined-paper diary-notebook-textarea"
            readOnly={!isToday}
            value={isToday ? entry.content : entry.content || 'No diary entry written on this day.'}
            placeholder="Pour your thoughts here... auto-saves privately!"
            onChange={(e) => updateTodayField({ content: e.target.value })}
          />
        </div>
      </section>
    );
  }

  return (
    <section className="cute-card diary-page-card">
      <div className="diary-top-row">
        <div>
          <h1 className="diary-script-title">
            {MONTH_NAMES[selectedMonth]} {selectedYear} Diary
          </h1>
          <p className="diary-subtitle">
            Click Today to write, or click any past day to read your saved memories.
          </p>
        </div>

        <button type="button" className="cute-btn-primary" onClick={handleOpenToday}>
          <Pencil size={15} />
          <span>Write Today&apos;s Diary</span>
        </button>
      </div>

      <div className="diary-weekdays" aria-hidden="true">
        {WEEKDAYS_SHORT.map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>

      <div className="diary-calendar-grid">
        {Array.from({ length: firstDayOffset }).map((_, idx) => (
          <div key={`blank-${idx}`} className="diary-day-blank" />
        ))}

        {Array.from({ length: daysInMonth }, (_, idx) => {
          const dayNum = idx + 1;
          const dateKey = formatDateKey(selectedYear, selectedMonth, dayNum);
          const entry = diaryEntries[dateKey];
          const hasEntry = hasDiaryContent(entry);
          const isToday = dateKey === todayKey;
          const moodMeta = DIARY_MOODS.find((m) => m.id === entry?.mood);

          return (
            <button
              key={dateKey}
              type="button"
              className={`diary-day-cell ${hasEntry ? 'has-entry' : ''} ${
                isToday ? 'is-today' : ''
              }`}
              onClick={() => setActiveDateKey(dateKey)}
            >
              <span className="diary-day-num-row">
                <span>{dayNum}</span>
                {isToday && <Star size={12} className="diary-today-star" fill="currentColor" />}
              </span>

              {hasEntry && (
                <span
                  className="diary-mood-chip"
                  style={moodMeta ? { color: moodMeta.color } : undefined}
                >
                  <BookOpen size={11} />
                  <span>{moodMeta ? moodMeta.label : 'Saved'}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
};
