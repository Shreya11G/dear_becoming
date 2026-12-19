import React, { useMemo, useState } from 'react';
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import { Award } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { DayInspector } from '../../components/Analytics/DayInspector';
import { MONTH_NAMES, WEEKDAYS_SHORT } from '../../constants/dates.constants';
import { usePlanner } from '../../context/PlannerContext';
import {
  formatDateKey,
  getDaysInMonth,
  getFirstDayOfMonth,
  parseDateKey,
} from '../../utils/dateUtils';
import { getTasksForDate } from '../../utils/scheduleUtils';
import { isDayStreakComplete } from '../../utils/streakUtils';
import './GraphsPage.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

export const GraphsPage: React.FC = () => {
  const { selectedMonth, selectedYear, tasks, completions, todayKey, monthBadges } = usePlanner();
  const activeMonthBadge = monthBadges[selectedMonth];

  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
  const firstDayOffset = getFirstDayOfMonth(selectedYear, selectedMonth);

  const defaultDayKey = useMemo(() => {
    const todayDate = parseDateKey(todayKey);
    if (
      todayDate.getFullYear() === selectedYear &&
      todayDate.getMonth() === selectedMonth
    ) {
      return todayKey;
    }
    return formatDateKey(selectedYear, selectedMonth, 1);
  }, [selectedMonth, selectedYear, todayKey]);

  const [selectedDayKey, setSelectedDayKey] = useState<string>(defaultDayKey);

  // Reset inspected day if user switches month/year outside the currently inspected month
  const inspectedPrefix = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-`;
  const activeInspectedKey = selectedDayKey.startsWith(inspectedPrefix)
    ? selectedDayKey
    : defaultDayKey;

  const dayStats = useMemo(() => {
    return Array.from({ length: daysInMonth }, (_, idx) => {
      const dayNum = idx + 1;
      const dateKey = formatDateKey(selectedYear, selectedMonth, dayNum);
      const doneIds = completions[dateKey] || [];
      const scheduled = getTasksForDate(tasks, completions, dateKey, todayKey);
      const scheduledDone = scheduled.filter((t) => doneIds.includes(t.id)).length;
      const isStreak = isDayStreakComplete(dateKey, tasks, completions, todayKey);

      const pct =
        scheduled.length > 0
          ? Math.round((scheduledDone / scheduled.length) * 100)
          : doneIds.length > 0 && dateKey < todayKey
            ? 100
            : 0;

      return {
        dayNum,
        dateKey,
        doneCount: scheduled.length > 0 ? scheduledDone : doneIds.length,
        scheduledCount: scheduled.length,
        pct,
        isStreak,
      };
    });
  }, [daysInMonth, selectedYear, selectedMonth, completions, tasks, todayKey]);

  const chartData: ChartData<'line'> = useMemo(
    () => ({
      labels: dayStats.map((d) => String(d.dayNum)),
      datasets: [
        {
          label: 'Completion %',
          data: dayStats.map((d) => d.pct),
          borderColor: '#EC4899',
          backgroundColor: 'rgba(236, 72, 153, 0.14)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.34,
          pointRadius: 5,
          pointHoverRadius: 7,
          pointBackgroundColor: dayStats.map((d) => (d.isStreak ? '#10B981' : '#EC4899')),
          pointBorderColor: '#FFFFFF',
          pointBorderWidth: 1.5,
        },
      ],
    }),
    [dayStats]
  );

  const chartOptions: ChartOptions<'line'> = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      onClick: (_event, elements) => {
        if (elements.length > 0) {
          const hit = dayStats[elements[0].index];
          if (hit) setSelectedDayKey(hit.dateKey);
        }
      },
      scales: {
        y: {
          min: 0,
          max: 100,
          ticks: {
            stepSize: 25,
            callback: (val) => `${val}%`,
            color: '#7F6277',
            font: { family: 'Quicksand, sans-serif', weight: 600 },
          },
          grid: {
            color: 'rgba(245, 207, 224, 0.45)',
          },
        },
        x: {
          ticks: {
            color: '#7F6277',
            font: { family: 'Quicksand, sans-serif', weight: 600 },
          },
          grid: {
            display: false,
          },
        },
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: '#4A3244',
          padding: 10,
          cornerRadius: 10,
          callbacks: {
            title: (items) => {
              const first = items[0];
              if (!first) return '';
              const stat = dayStats[first.dataIndex];
              return stat ? stat.dateKey : '';
            },
            label: (item) => {
              const stat = dayStats[item.dataIndex];
              if (!stat) return '';
              const base =
                stat.scheduledCount > 0
                  ? `${stat.doneCount}/${stat.scheduledCount} scheduled (${stat.pct}%)`
                  : `${stat.doneCount} completed`;
              return stat.isStreak ? `${base} · 100% Streak Day` : base;
            },
          },
        },
      },
    }),
    [dayStats, setSelectedDayKey]
  );

  return (
    <div className="graphs-stack">
      {/* Top Chart Card */}
      <section className="cute-card graphs-card">
        <div className="graphs-header-row">
          <div>
            <h1 className="graphs-title">
              Monthly Daily Progress &middot; {MONTH_NAMES[selectedMonth]} {selectedYear}
            </h1>
            <p className="graphs-subtitle" style={{ marginBottom: 0 }}>
              Hover any point to inspect completed vs. scheduled tasks. Green dot = 100% Streak
              Day, Pink dot = Incomplete.
            </p>
          </div>

          {activeMonthBadge && (
            <span className={`graphs-badge-pill ${activeMonthBadge.unlocked ? 'unlocked' : ''}`}>
              <Award size={14} />
              <span>
                {activeMonthBadge.unlocked
                  ? `${activeMonthBadge.label} Batch Unlocked`
                  : `${activeMonthBadge.label} Batch: ${activeMonthBadge.completedDays}/${activeMonthBadge.totalDays} days`}
              </span>
            </span>
          )}
        </div>

        <div className="graphs-chart-wrap">
          <Line data={chartData} options={chartOptions} />
        </div>
      </section>

      {/* Bottom 2-Column Grid */}
      <div className="graphs-bottom-grid">
        <section className="cute-card graphs-card">
          <h2 className="graphs-title">Click a Day to Inspect</h2>
          <p className="graphs-subtitle">
            Green days earned 100% streak credit. Click any date to inspect completed tasks and
            notes.
          </p>

          <div className="mini-cal-weekdays" aria-hidden="true">
            {WEEKDAYS_SHORT.map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          <div className="mini-cal-grid">
            {Array.from({ length: firstDayOffset }).map((_, idx) => (
              <div key={`blank-${idx}`} />
            ))}

            {dayStats.map((stat) => {
              const isSelected = stat.dateKey === activeInspectedKey;
              const isPartial = !stat.isStreak && stat.doneCount > 0;
              return (
                <button
                  key={stat.dateKey}
                  type="button"
                  className={`mini-cal-day ${stat.isStreak ? 'streak' : isPartial ? 'partial' : ''} ${
                    isSelected ? 'selected' : ''
                  }`}
                  onClick={() => setSelectedDayKey(stat.dateKey)}
                >
                  {stat.dayNum}
                </button>
              );
            })}
          </div>
        </section>

        <DayInspector dateKey={activeInspectedKey} />
      </div>
    </div>
  );
};
