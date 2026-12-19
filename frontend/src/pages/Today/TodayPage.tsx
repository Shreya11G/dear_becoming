import React, { useState } from 'react';
import { Award, Check, Flame, Plus, Sparkles, Trash2, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { TeddyCompanion } from '../../components/Today/TeddyCompanion';
import { TODO_TAGS } from '../../constants/colors.constants';
import { WEEKDAYS_SHORT } from '../../constants/dates.constants';
import { useAuth } from '../../context/AuthContext';
import { usePlanner } from '../../context/PlannerContext';
import type { TodoTag } from '../../types/planner.types';
import { formatPrettyDate, parseDateKey } from '../../utils/dateUtils';
import { getScheduleSummary } from '../../utils/scheduleUtils';
import { getTeddyMood } from '../../utils/streakUtils';
import { getFirstName } from '../../utils/validators';
import './TodayPage.css';

export const TodayPage: React.FC = () => {
  const navigate = useNavigate();
  const { userData } = useAuth();
  const {
    todayKey,
    scheduledToday,
    completions,
    todos,
    streakStats,
    badges,
    todayMonthBadges,
    todayYearBadgeStatus,
    teddyHopCounter,
    toggleTodayTask,
    addTodo,
    toggleTodo,
    deleteTodo,
  } = usePlanner();

  const [todoText, setTodoText] = useState('');
  const [todoTag, setTodoTag] = useState<TodoTag>('personal');

  const firstName = getFirstName(userData?.name);
  const doneIds = completions[todayKey] || [];
  const { todayDoneCount, todayTotalCount, todayComplete, currentStreak, bestStreak } =
    streakStats;

  const pct = todayTotalCount > 0 ? Math.round((todayDoneCount / todayTotalCount) * 100) : 0;
  const remaining = Math.max(0, todayTotalCount - todayDoneCount);
  const teddyMood = getTeddyMood(todayDoneCount, todayTotalCount);
  const weekdayIndex = parseDateKey(todayKey).getDay();
  const weekdayShort = WEEKDAYS_SHORT[weekdayIndex] || 'Today';
  const currentMonthIdx = parseDateKey(todayKey).getMonth();
  const currentMonthBadge = todayMonthBadges[currentMonthIdx];

  const pendingTodosCount = todos.filter((t) => !t.done).length;

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!todoText.trim()) return;
    const textToSave = todoText;
    setTodoText('');
    await addTodo(textToSave, todoTag);
  };

  return (
    <div className="today-grid">
      {/* Left Column: Today's Tasks + Anytime To-Do List */}
      <div className="today-left-col">
        {/* Card 1: Today's Scheduled Tasks */}
        <section className="cute-card today-section-card">
          <div className="today-card-header">
            <div className="today-title-group">
              <h1 className="today-script-title">Today&apos;s Tasks</h1>
              <span className="today-date-pill">{formatPrettyDate(todayKey)}</span>
            </div>

            <button
              type="button"
              className="cute-btn-soft"
              onClick={() => navigate('/planner')}
            >
              <Plus size={15} />
              <span>Add in Planner</span>
            </button>
          </div>

          <p className="today-subtitle">
            Showing your scheduled Daily, {weekdayShort}, and Today Only tasks. Complete 50% to make
            Teddy happy &amp; 100% for him to jump and lock in your streak!
          </p>

          {scheduledToday.length === 0 ? (
            <div className="today-empty-state">
              <p>No scheduled tasks for today yet.</p>
              <button
                type="button"
                className="cute-btn-primary"
                onClick={() => navigate('/planner')}
              >
                <Plus size={15} />
                <span>Schedule a Task in Planner</span>
              </button>
            </div>
          ) : (
            <div className="today-task-list">
              {scheduledToday.map((task) => {
                const isDone = doneIds.includes(task.id);
                return (
                  <button
                    key={task.id}
                    type="button"
                    className={`today-task-row ${isDone ? 'done' : ''}`}
                    onClick={() => void toggleTodayTask(task.id)}
                  >
                    <div className="today-task-main">
                      <span
                        className="today-checkbox"
                        style={{
                          borderColor: task.color,
                          backgroundColor: isDone ? task.color : '#ffffff',
                        }}
                        aria-hidden="true"
                      >
                        {isDone && <Check size={14} strokeWidth={3} />}
                      </span>

                      <div className="today-task-meta">
                        <span className="today-task-name">{task.name}</span>
                        <span className="today-task-schedule">
                          <span
                            className="today-color-dot"
                            style={{ backgroundColor: task.color }}
                          />
                          <span>
                            {getScheduleSummary(task, todayKey)}
                            {task.isDeleted ? ' · Deleted for future' : ''}
                          </span>
                        </span>
                      </div>
                    </div>

                    <span className={`today-status-pill ${isDone ? 'done' : 'pending'}`}>
                      {isDone ? 'Done' : 'Pending'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Card 2: Anytime To-Do List */}
        <section className="cute-card today-section-card">
          <div className="today-card-header">
            <h2 className="today-script-title">Anytime To-Do List</h2>
            <span className="todo-left-badge">{pendingTodosCount} left</span>
          </div>

          <p className="today-subtitle">
            Got extra free time today? Complete flexible bonus tasks here — your daily streak
            requires 100% of Today&apos;s Tasks above!
          </p>

          <form className="todo-form" onSubmit={handleAddTodo}>
            <div className="todo-input-row">
              <input
                type="text"
                className="todo-input"
                placeholder="Add an anytime bonus to-do..."
                value={todoText}
                onChange={(e) => setTodoText(e.target.value)}
                maxLength={240}
              />
              <button type="submit" className="cute-btn-primary">
                Add
              </button>
            </div>

            <div className="todo-tag-row" role="radiogroup" aria-label="To-do category">
              {TODO_TAGS.map((tagOption) => {
                const selected = todoTag === tagOption.id;
                return (
                  <button
                    key={tagOption.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`todo-tag-choice ${selected ? 'selected' : ''}`}
                    style={
                      selected
                        ? { backgroundColor: tagOption.bg, color: tagOption.text }
                        : undefined
                    }
                    onClick={() => setTodoTag(tagOption.id)}
                  >
                    {tagOption.label}
                  </button>
                );
              })}
            </div>
          </form>

          {todos.length === 0 ? (
            <div className="today-empty-state">
              <p>No bonus to-dos yet. Add one above whenever inspiration strikes!</p>
            </div>
          ) : (
            <div className="todo-list">
              {todos.map((item) => {
                const tagMeta =
                  TODO_TAGS.find((t) => t.id === item.tag) || TODO_TAGS[0];
                return (
                  <div key={item.id} className={`todo-row ${item.done ? 'done' : ''}`}>
                    <button
                      type="button"
                      className="todo-toggle-btn"
                      onClick={() => void toggleTodo(item.id)}
                    >
                      <span
                        className={`todo-check-circle ${item.done ? 'checked' : ''}`}
                        aria-hidden="true"
                      >
                        {item.done && <Check size={12} strokeWidth={3} />}
                      </span>
                      <span className="todo-text">{item.text}</span>
                    </button>

                    <div className="todo-row-actions">
                      <span
                        className="todo-tag-pill"
                        style={{ backgroundColor: tagMeta.bg, color: tagMeta.text }}
                      >
                        {tagMeta.label}
                      </span>
                      <button
                        type="button"
                        className="todo-delete-btn"
                        aria-label={`Delete ${item.text}`}
                        onClick={() => void deleteTodo(item.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Right Column: Teddy Companion + Daily Streak */}
      <div className="today-right-col">
        <TeddyCompanion
          mood={teddyMood}
          doneCount={todayDoneCount}
          totalCount={todayTotalCount}
          firstName={firstName}
          hopTrigger={teddyHopCounter}
        />

        <section className="cute-card streak-card" aria-label="Daily Streak">
          <div className="streak-header">
            <div className="streak-title-wrap">
              <Flame size={20} />
              <h2 className="streak-title">Daily Streak</h2>
            </div>

            <span
              className={`streak-status-badge ${todayComplete ? 'counted' : 'required'}`}
            >
              {todayComplete ? 'Today Counted' : '100% Required'}
            </span>
          </div>

          <div className="streak-stats-grid">
            <div className="streak-stat-box flame">
              <Flame size={16} />
              <span className="streak-stat-value">{currentStreak}</span>
              <span className="streak-stat-label">
                {todayComplete ? 'Streak Safe' : 'At Risk'}
              </span>
            </div>

            <div className="streak-stat-box best">
              <Trophy size={16} />
              <span className="streak-stat-value">{bestStreak}</span>
              <span className="streak-stat-label">Best</span>
            </div>

            <div className="streak-stat-box today">
              <Sparkles size={16} />
              <span className="streak-stat-value">
                {todayDoneCount}/{todayTotalCount}
              </span>
              <span className="streak-stat-label">Today</span>
            </div>
          </div>

          <div className="streak-progress-head">
            <span>All Today&apos;s Tasks</span>
            <span>
              {todayDoneCount}/{todayTotalCount} ({pct}%)
            </span>
          </div>

          <div className="streak-progress-track">
            <div
              className={`streak-progress-fill ${todayComplete ? 'complete' : ''}`}
              style={{ width: `${pct}%` }}
            />
          </div>

          {todayTotalCount === 0 ? (
            <div className="streak-callout warn">
              Schedule at least one task in Planner so you can build your 100% daily streak!
            </div>
          ) : todayComplete ? (
            <div className="streak-callout safe">
              You completed all {todayTotalCount}/{todayTotalCount} scheduled tasks for today.
            </div>
          ) : (
            <div className="streak-callout warn">
              Today isn&apos;t counted yet: Complete {remaining} remaining task
              {remaining === 1 ? '' : 's'} to earn Day {currentStreak + 1}, or your streak breaks at
              midnight!
            </div>
          )}

          {/* Monthly & Yearly Streak Badges */}
          <div className="streak-badges-mini">
            <div className="streak-badges-mini-head">
              <span>Streak Batches ({badges.length} unlocked)</span>
              <button
                type="button"
                className="streak-badges-link"
                onClick={() => navigate('/year')}
              >
                View all &rarr;
              </button>
            </div>

            <div className="streak-badges-goals">
              {currentMonthBadge && (
                <div
                  className={`streak-goal-chip ${currentMonthBadge.unlocked ? 'unlocked' : ''}`}
                >
                  <span className="streak-goal-title">{currentMonthBadge.label} Batch</span>
                  <span>
                    {currentMonthBadge.unlocked
                      ? 'Unlocked!'
                      : `${currentMonthBadge.completedDays}/${currentMonthBadge.totalDays} days`}
                  </span>
                </div>
              )}

              <div
                className={`streak-goal-chip ${todayYearBadgeStatus.unlocked ? 'unlocked' : ''}`}
              >
                <span className="streak-goal-title">{todayYearBadgeStatus.label} Year Batch</span>
                <span>
                  {todayYearBadgeStatus.unlocked
                    ? 'Unlocked!'
                    : `${todayYearBadgeStatus.completedDays}/${todayYearBadgeStatus.totalDays} days`}
                </span>
              </div>
            </div>

            {badges.length > 0 && (
              <div className="streak-earned-pills">
                {badges.slice(0, 4).map((b) => (
                  <span key={b.badgeKey} className="streak-earned-pill">
                    <Award size={11} />
                    <span>{b.label}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
