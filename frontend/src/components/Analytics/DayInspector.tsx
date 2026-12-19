import React from 'react';
import { BookHeart, CheckCircle2, Sparkles } from 'lucide-react';
import { DIARY_MOODS } from '../../constants/colors.constants';
import { usePlanner } from '../../context/PlannerContext';
import type { ScheduledTask } from '../../types/planner.types';
import { formatPrettyDate } from '../../utils/dateUtils';
import { getTasksForDate } from '../../utils/scheduleUtils';
import { hasDiaryContent, isDayStreakComplete } from '../../utils/streakUtils';
import './DayInspector.css';

interface DayInspectorProps {
  dateKey: string;
}

export const DayInspector: React.FC<DayInspectorProps> = ({ dateKey }) => {
  const { tasks, completions, todos, diaryEntries, todayKey } = usePlanner();

  const doneIds = completions[dateKey] || [];
  const scheduledForDay = getTasksForDate(tasks, completions, dateKey, todayKey);
  const completedTasks = doneIds
    .map((id) => tasks.find((t) => t.id === id))
    .filter((t): t is ScheduledTask => Boolean(t));

  const completedBonusTodos = todos.filter((t) => t.done && t.doneDate === dateKey);
  const isStreakDay = isDayStreakComplete(dateKey, tasks, completions, todayKey);
  const diaryEntry = diaryEntries[dateKey];
  const hasDiary = hasDiaryContent(diaryEntry);
  const moodMeta = DIARY_MOODS.find((m) => m.id === diaryEntry?.mood);

  const scheduledDoneCount = scheduledForDay.filter((t) => doneIds.includes(t.id)).length;

  return (
    <section className="cute-card inspector-card" aria-label="Day Inspector">
      <div className="inspector-header">
        <div>
          <span className="inspector-eyebrow">DAY INSPECTOR</span>
          <h2 className="inspector-date-title">{formatPrettyDate(dateKey)}</h2>
        </div>

        <div className="inspector-badges">
          {isStreakDay && (
            <span className="inspector-badge streak">
              <CheckCircle2 size={13} />
              <span>100% Streak Day</span>
            </span>
          )}
          <span className="inspector-badge progress">
            {scheduledForDay.length > 0
              ? `${scheduledDoneCount}/${scheduledForDay.length} scheduled`
              : `${completedTasks.length} completed`}
          </span>
        </div>
      </div>

      {completedTasks.length === 0 && completedBonusTodos.length === 0 ? (
        <div className="inspector-empty">No completed tasks logged on this day.</div>
      ) : (
        <div className="inspector-list">
          {completedTasks.map((task) => (
            <div key={task.id} className="inspector-row">
              <div className="inspector-row-main">
                <span
                  className="inspector-dot"
                  style={{ backgroundColor: task.color }}
                />
                <span>{task.name}</span>
              </div>
              <span className="inspector-row-tag">
                {task.isDeleted ? 'Archived History' : 'Scheduled'}
              </span>
            </div>
          ))}

          {completedBonusTodos.map((todo) => (
            <div key={todo.id} className="inspector-row">
              <div className="inspector-row-main">
                <Sparkles size={14} color="#8B5CF6" />
                <span>{todo.text}</span>
              </div>
              <span className="inspector-row-tag bonus">Anytime Bonus</span>
            </div>
          ))}
        </div>
      )}

      {hasDiary && diaryEntry && (
        <div className="inspector-diary-box">
          <div className="inspector-diary-head">
            <BookHeart size={15} />
            <span>
              Diary Note{moodMeta ? ` · ${moodMeta.label}` : ''}
            </span>
          </div>

          {diaryEntry.highlight && (
            <p className="inspector-diary-highlight">Highlight: {diaryEntry.highlight}</p>
          )}
          {diaryEntry.gratitude && (
            <p className="inspector-diary-highlight">Grateful for: {diaryEntry.gratitude}</p>
          )}
          {diaryEntry.content && (
            <p className="inspector-diary-content">{diaryEntry.content}</p>
          )}
        </div>
      )}
    </section>
  );
};
