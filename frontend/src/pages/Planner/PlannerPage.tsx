import React, { useState } from 'react';
import {
  Archive,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { TASK_COLORS } from '../../constants/colors.constants';
import { SHORT_MONTH_NAMES, WEEKDAYS_SHORT } from '../../constants/dates.constants';
import { usePlanner } from '../../context/PlannerContext';
import type { ScheduleType } from '../../types/planner.types';
import { parseDateKey } from '../../utils/dateUtils';
import { getScheduleSummary, isTaskScheduledForDate } from '../../utils/scheduleUtils';
import './PlannerPage.css';

type FilterTab = 'all' | ScheduleType;

export const PlannerPage: React.FC = () => {
  const navigate = useNavigate();
  const { tasks, todayKey, addScheduledTask, softDeleteTask, restoreTask } = usePlanner();

  const [name, setName] = useState('');
  const [scheduleType, setScheduleType] = useState<ScheduleType>('daily');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([1, 3, 5]);
  const [specificDate, setSpecificDate] = useState(todayKey);
  const [color, setColor] = useState(TASK_COLORS[0]);
  const [submitting, setSubmitting] = useState(false);

  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [showArchived, setShowArchived] = useState(false);

  const todayDateObj = parseDateKey(todayKey);
  const todayShortLabel = `${SHORT_MONTH_NAMES[todayDateObj.getMonth()]} ${todayDateObj.getDate()}`;

  const activeTasks = tasks.filter((t) => !t.isDeleted);
  const archivedTasks = tasks.filter((t) => t.isDeleted);

  const filteredActive =
    filterTab === 'all'
      ? activeTasks
      : activeTasks.filter((t) => t.scheduleType === filterTab);

  const toggleWeekday = (dayIdx: number) => {
    setDaysOfWeek((prev) =>
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error('Please enter a task name.');
      return;
    }
    if (scheduleType === 'customDays' && daysOfWeek.length === 0) {
      toast.error('Pick at least one day of the week.');
      return;
    }
    if (scheduleType === 'specificDate' && !specificDate) {
      toast.error('Please choose a specific date.');
      return;
    }

    setSubmitting(true);
    try {
      const ok = await addScheduledTask({
        name: trimmed,
        color,
        scheduleType,
        daysOfWeek: scheduleType === 'customDays' ? daysOfWeek : [],
        specificDate: scheduleType === 'specificDate' ? specificDate : '',
      });
      if (ok) {
        setName('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="planner-stack">
      {/* Card 1: Schedule New Task */}
      <section className="cute-card planner-card">
        <div className="planner-header">
          <div>
            <h1 className="planner-title">Planner &middot; Schedule Your Tasks</h1>
            <p className="planner-subtitle">
              Add Daily habits, Custom Days routines, or Specific Date tasks. Tasks due today
              automatically appear on the Today tab.
            </p>
          </div>

          <button
            type="button"
            className="cute-btn-soft"
            onClick={() => navigate('/today')}
          >
            <span>Go to Today&apos;s Tasks</span>
            <ArrowRight size={15} />
          </button>
        </div>

        <form className="planner-form" onSubmit={handleSubmit}>
          <div>
            <label className="planner-label" htmlFor="planner-task-name">
              Task Name
            </label>
            <input
              id="planner-task-name"
              type="text"
              className="planner-input"
              placeholder="e.g., Read 20 pages, Gym workout, Submit assignment..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={160}
              required
            />
          </div>

          <div>
            <span className="planner-label">Repeat / Schedule</span>
            <div className="schedule-modes" role="radiogroup" aria-label="Schedule Type">
              <button
                type="button"
                role="radio"
                aria-checked={scheduleType === 'daily'}
                className={`schedule-mode-card ${scheduleType === 'daily' ? 'active' : ''}`}
                onClick={() => setScheduleType('daily')}
              >
                <span className="schedule-mode-title">Every Day (Daily)</span>
                <span className="schedule-mode-sub">Repeats daily</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={scheduleType === 'customDays'}
                className={`schedule-mode-card ${scheduleType === 'customDays' ? 'active' : ''}`}
                onClick={() => setScheduleType('customDays')}
              >
                <span className="schedule-mode-title">Custom Days</span>
                <span className="schedule-mode-sub">Pick Sun&ndash;Sat</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={scheduleType === 'specificDate'}
                className={`schedule-mode-card ${scheduleType === 'specificDate' ? 'active' : ''}`}
                onClick={() => setScheduleType('specificDate')}
              >
                <span className="schedule-mode-title">Specific Date</span>
                <span className="schedule-mode-sub">One-time date</span>
              </button>
            </div>
          </div>

          {scheduleType === 'customDays' && (
            <div className="planner-subpanel">
              <span className="planner-label">Select Days of the Week</span>
              <div className="weekday-pills">
                {WEEKDAYS_SHORT.map((dayLabel, idx) => {
                  const selected = daysOfWeek.includes(idx);
                  return (
                    <button
                      key={dayLabel}
                      type="button"
                      className={`weekday-pill ${selected ? 'selected' : ''}`}
                      onClick={() => toggleWeekday(idx)}
                    >
                      {dayLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {scheduleType === 'specificDate' && (
            <div className="planner-subpanel">
              <label className="planner-label" htmlFor="planner-specific-date">
                Pick Date:
              </label>
              <div className="specific-date-row">
                <input
                  id="planner-specific-date"
                  type="date"
                  className="planner-date-input"
                  value={specificDate}
                  onChange={(e) => setSpecificDate(e.target.value)}
                />
                <button
                  type="button"
                  className="cute-btn-soft"
                  onClick={() => setSpecificDate(todayKey)}
                >
                  Set Today ({todayShortLabel})
                </button>
              </div>
            </div>
          )}

          <div className="planner-bottom-row">
            <div className="color-swatches-wrap">
              <span className="color-swatches-label">Pastel Tag Color:</span>
              <div className="color-swatches">
                {TASK_COLORS.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    aria-label={`Select color ${swatch}`}
                    className={`color-swatch ${color === swatch ? 'selected' : ''}`}
                    style={{ backgroundColor: swatch }}
                    onClick={() => setColor(swatch)}
                  />
                ))}
              </div>
            </div>

            <button type="submit" className="cute-btn-primary" disabled={submitting}>
              <Plus size={16} />
              <span>{submitting ? 'Adding...' : 'Add to Schedule'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Card 2: Scheduled & Archived Tasks */}
      <section className="cute-card planner-card">
        <div className="planner-header">
          <div>
            <h2 className="planner-title">Your Scheduled Tasks ({activeTasks.length})</h2>
          </div>
        </div>

        <div className="planner-filter-row" role="tablist" aria-label="Filter scheduled tasks">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'daily', label: 'Daily' },
              { id: 'customDays', label: 'Custom Days' },
              { id: 'specificDate', label: 'Specific Date' },
            ] as Array<{ id: FilterTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filterTab === tab.id}
              className={`planner-filter-pill ${filterTab === tab.id ? 'active' : ''}`}
              onClick={() => setFilterTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filteredActive.length === 0 ? (
          <div className="planner-empty">
            No scheduled tasks in this filter yet. Add one above to get started!
          </div>
        ) : (
          <div className="planner-task-list">
            {filteredActive.map((task) => {
              const dueToday = isTaskScheduledForDate(task, todayKey);
              return (
                <div key={task.id} className="planner-task-row">
                  <div className="planner-task-info">
                    <span
                      className="planner-task-dot"
                      style={{ backgroundColor: task.color }}
                    />
                    <span className="planner-task-name">{task.name}</span>
                  </div>

                  <div className="planner-task-badges">
                    <span className="planner-schedule-badge">
                      {getScheduleSummary(task, todayKey)}
                    </span>
                    {dueToday && (
                      <span className="planner-today-badge">In Today&apos;s Tasks</span>
                    )}
                    <button
                      type="button"
                      className="planner-archive-btn"
                      onClick={() => void softDeleteTask(task.id)}
                    >
                      <Trash2 size={13} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Collapsible Archived Drawer */}
        {archivedTasks.length > 0 && (
          <div className="archived-drawer">
            <button
              type="button"
              className="archived-toggle-btn"
              onClick={() => setShowArchived((prev) => !prev)}
            >
              {showArchived ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              <Archive size={15} />
              <span>Archived Tasks &middot; History Kept ({archivedTasks.length})</span>
            </button>

            {showArchived && (
              <div className="archived-list">
                {archivedTasks.map((task) => (
                  <div key={task.id} className="archived-row">
                    <div className="planner-task-info">
                      <span
                        className="planner-task-dot"
                        style={{ backgroundColor: task.color, opacity: 0.6 }}
                      />
                      <span className="archived-name">{task.name}</span>
                    </div>

                    <div className="planner-task-badges">
                      <span className="history-kept-badge">History Preserved</span>
                      <button
                        type="button"
                        className="restore-btn"
                        onClick={() => void restoreTask(task.id)}
                      >
                        <RotateCcw size={13} />
                        <span>Restore</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
