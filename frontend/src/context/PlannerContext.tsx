import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { APP_NAME, MAX_YEAR, MIN_YEAR } from '../constants/dates.constants';
import { analyticsService } from '../services/analyticsService';
import { diaryService } from '../services/diaryService';
import { CreateTaskPayload, taskService } from '../services/taskService';
import { todayService } from '../services/todayService';
import { todoService } from '../services/todoService';
import {
  CompletionMap,
  DiaryEntry,
  DiaryMap,
  ScheduledTask,
  StreakStats,
  TodoItem,
  TodoTag,
} from '../types/planner.types';
import { getEffectiveToday, getTodayKey } from '../utils/dateUtils';
import { getTasksScheduledForDate, isTaskScheduledForDate } from '../utils/scheduleUtils';
import { calculateStreakStats, hasDiaryContent } from '../utils/streakUtils';
import { useAuth } from './AuthContext';

interface PlannerContextValue {
  diaryTitle: string;
  tasks: ScheduledTask[];
  completions: CompletionMap;
  todos: TodoItem[];
  diaryEntries: DiaryMap;
  isLoading: boolean;
  loadError: string | null;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
  selectedMonth: number;
  selectedYear: number;
  todayKey: string;
  teddyHopCounter: number;
  scheduledToday: ScheduledTask[];
  streakStats: StreakStats;
  setSelectedMonth: (month: number) => void;
  setSelectedYear: (year: number) => void;
  goToPrevMonth: () => void;
  goToNextMonth: () => void;
  retryLoad: () => void;
  updateDiaryTitle: (nextTitle: string) => void;
  finalizeDiaryTitle: () => void;
  addScheduledTask: (payload: CreateTaskPayload) => Promise<boolean>;
  softDeleteTask: (taskId: string) => Promise<void>;
  restoreTask: (taskId: string) => Promise<void>;
  toggleTodayTask: (taskId: string) => Promise<void>;
  addTodo: (text: string, tag: TodoTag) => Promise<void>;
  toggleTodo: (todoId: string) => Promise<void>;
  deleteTodo: (todoId: string) => Promise<void>;
  saveDiaryEntry: (dateKey: string, entry: DiaryEntry) => void;
}

const PlannerContext = createContext<PlannerContextValue | undefined>(undefined);

export const PlannerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoggedin, userData, updateProfile } = useAuth();
  const initialDate = getEffectiveToday();

  const [diaryTitle, setDiaryTitle] = useState<string>(APP_NAME);
  const [tasks, setTasks] = useState<ScheduledTask[]>([]);
  const [completions, setCompletions] = useState<CompletionMap>({});
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [diaryEntries, setDiaryEntries] = useState<DiaryMap>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [selectedMonth, setSelectedMonthState] = useState<number>(initialDate.getMonth());
  const [selectedYear, setSelectedYearState] = useState<number>(
    Math.min(MAX_YEAR, Math.max(MIN_YEAR, initialDate.getFullYear()))
  );
  const [todayKey, setTodayKey] = useState<string>(getTodayKey);
  const [teddyHopCounter, setTeddyHopCounter] = useState<number>(0);

  const diaryDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const diaryAbortRef = useRef<AbortController | null>(null);
  const titleDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync editable title from user profile when loaded
  useEffect(() => {
    if (userData?.diaryTitle) {
      setDiaryTitle(userData.diaryTitle);
    } else if (!isLoggedin) {
      setDiaryTitle(APP_NAME);
    }
  }, [userData?.diaryTitle, isLoggedin]);

  // Keep todayKey fresh if left open past the 5:00 AM daily rollover
  useEffect(() => {
    const interval = setInterval(() => {
      const fresh = getTodayKey();
      setTodayKey((prev) => (prev === fresh ? prev : fresh));
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  // Load full workspace when user logs in
  const loadWorkspace = useCallback(async () => {
    if (!isLoggedin) {
      if (diaryDebounceRef.current) clearTimeout(diaryDebounceRef.current);
      if (titleDebounceRef.current) clearTimeout(titleDebounceRef.current);
      setTasks([]);
      setCompletions({});
      setTodos([]);
      setDiaryEntries({});
      setLoadError(null);
      setIsLoading(false);
      setSaveStatus('idle');
      return;
    }

    setIsLoading(true);
    setLoadError(null);
    try {
      const [tasksRes, completionsRes, todosRes, diaryRes] = await Promise.all([
        taskService.getTasks(),
        analyticsService.getCompletionsByYear(selectedYear),
        todoService.getTodos(),
        diaryService.getDiaryEntries(selectedYear),
      ]);

      setTasks(tasksRes.tasks || []);
      setCompletions(completionsRes.completions || {});
      setTodos(todosRes.todos || []);
      setDiaryEntries(diaryRes.diary || {});
      setSaveStatus('idle');
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Could not sync your workspace.');
    } finally {
      setIsLoading(false);
    }
  }, [isLoggedin, selectedYear]);

  useEffect(() => {
    void loadWorkspace();
    return () => {
      if (diaryDebounceRef.current) clearTimeout(diaryDebounceRef.current);
      if (titleDebounceRef.current) clearTimeout(titleDebounceRef.current);
      if (diaryAbortRef.current) diaryAbortRef.current.abort();
    };
  }, [loadWorkspace]);

  // Computed Today & Strict 100% Streak Stats
  const scheduledToday = useMemo(
    () => getTasksScheduledForDate(tasks, todayKey),
    [tasks, todayKey]
  );

  const streakStats = useMemo(
    () => calculateStreakStats(tasks, completions, todayKey),
    [tasks, completions, todayKey]
  );

  // Month & Year Clamped Navigation
  const setSelectedMonth = useCallback((month: number) => {
    setSelectedMonthState(Math.max(0, Math.min(11, month)));
  }, []);

  const setSelectedYear = useCallback((year: number) => {
    setSelectedYearState(Math.max(MIN_YEAR, Math.min(MAX_YEAR, year)));
  }, []);

  const goToPrevMonth = useCallback(() => {
    setSelectedMonthState((prevM) => {
      if (prevM === 0) {
        if (selectedYear > MIN_YEAR) {
          setSelectedYearState((y) => Math.max(MIN_YEAR, y - 1));
          return 11;
        }
        return 0;
      }
      return prevM - 1;
    });
  }, [selectedYear]);

  const goToNextMonth = useCallback(() => {
    setSelectedMonthState((prevM) => {
      if (prevM === 11) {
        if (selectedYear < MAX_YEAR) {
          setSelectedYearState((y) => Math.min(MAX_YEAR, y + 1));
          return 0;
        }
        return 11;
      }
      return prevM + 1;
    });
  }, [selectedYear]);

  // Editable Header Title (allows clearing while typing, falls back onBlur)
  const updateDiaryTitle = useCallback(
    (nextTitle: string) => {
      setDiaryTitle(nextTitle);
      if (titleDebounceRef.current) clearTimeout(titleDebounceRef.current);
      const trimmed = nextTitle.trim();
      if (!trimmed) return;
      setSaveStatus('saving');
      titleDebounceRef.current = setTimeout(async () => {
        const ok = await updateProfile({ diaryTitle: trimmed });
        setSaveStatus(ok ? 'saved' : 'error');
      }, 600);
    },
    [updateProfile]
  );

  const finalizeDiaryTitle = useCallback(() => {
    if (!diaryTitle.trim()) {
      setDiaryTitle(APP_NAME);
      void updateProfile({ diaryTitle: APP_NAME });
    }
  }, [diaryTitle, updateProfile]);

  // Planner: Create Daily / Custom Days / Specific Date Task
  const addScheduledTask = useCallback(
    async (payload: CreateTaskPayload): Promise<boolean> => {
      setSaveStatus('saving');
      try {
        const res = await taskService.createTask(payload);
        if (res.success && res.task) {
          setTasks((prev) => [res.task, ...prev]);
          setSaveStatus('saved');
          const dueToday = isTaskScheduledForDate(res.task, todayKey);
          toast.success(
            dueToday
              ? `Added "${res.task.name}" — now showing in Today's Tasks!`
              : `Scheduled "${res.task.name}" in Planner!`
          );
          return true;
        }
        setSaveStatus('error');
        return false;
      } catch (error) {
        setSaveStatus('error');
        toast.error(error instanceof Error ? error.message : 'Could not add task.');
        return false;
      }
    },
    [todayKey]
  );

  // Planner: History-Preserving Soft Delete
  const softDeleteTask = useCallback(async (taskId: string) => {
    setSaveStatus('saving');
    try {
      const res = await taskService.softDeleteTask(taskId);
      if (res.success && res.task) {
        setTasks((prev) => prev.map((t) => (t.id === taskId ? res.task : t)));
        setSaveStatus('saved');
        toast.info(`Archived "${res.task.name}" — past completion history preserved.`);
      }
    } catch (error) {
      setSaveStatus('error');
      toast.error(error instanceof Error ? error.message : 'Could not archive task.');
    }
  }, []);

  // Planner: Restore Archived Task
  const restoreTask = useCallback(async (taskId: string) => {
    setSaveStatus('saving');
    try {
      const res = await taskService.restoreTask(taskId);
      if (res.success && res.task) {
        setTasks((prev) => prev.map((t) => (t.id === taskId ? res.task : t)));
        setSaveStatus('saved');
        toast.success(`Restored "${res.task.name}" to your schedule.`);
      }
    } catch (error) {
      setSaveStatus('error');
      toast.error(error instanceof Error ? error.message : 'Could not restore task.');
    }
  }, []);

  // Today: Toggle Scheduled Task Completion with Optimistic UI & 100% Streak Feedback
  const toggleTodayTask = useCallback(
    async (taskId: string) => {
      const prevIds = completions[todayKey] || [];
      const wasDone = prevIds.includes(taskId);
      const optimisticIds = wasDone
        ? prevIds.filter((id) => id !== taskId)
        : [...prevIds, taskId];

      const total = scheduledToday.length;
      const prevDoneCount = scheduledToday.filter((t) => prevIds.includes(t.id)).length;
      const nextDoneCount = scheduledToday.filter((t) => optimisticIds.includes(t.id)).length;

      setCompletions((prev) => ({ ...prev, [todayKey]: optimisticIds }));
      if (!wasDone) setTeddyHopCounter((c) => c + 1);
      setSaveStatus('saving');

      try {
        const res = await todayService.toggleCompletion(todayKey, taskId);
        if (res.success) {
          setCompletions((prev) => ({ ...prev, [todayKey]: res.completedTaskIds }));
          setSaveStatus('saved');

          if (!wasDone && total > 0 && nextDoneCount === total) {
            toast.success(
              `All ${total}/${total} tasks done! Teddy is jumping & today's streak is locked in!`
            );
          } else if (
            !wasDone &&
            total > 0 &&
            prevDoneCount < total / 2 &&
            nextDoneCount >= total / 2 &&
            nextDoneCount < total
          ) {
            toast.info('Halfway complete! Teddy is feeling happy now!');
          } else if (wasDone && total > 0 && nextDoneCount === total - 1) {
            toast.warning("Complete all today's tasks or today's streak won't count!");
          }
        }
      } catch (error) {
        // Roll back on failure
        setCompletions((prev) => ({ ...prev, [todayKey]: prevIds }));
        setSaveStatus('error');
        toast.error(error instanceof Error ? error.message : 'Could not update task.');
      }
    },
    [completions, scheduledToday, todayKey]
  );

  // Anytime To-Do List Actions
  const addTodo = useCallback(async (text: string, tag: TodoTag) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setSaveStatus('saving');
    try {
      const res = await todoService.createTodo({ text: trimmed, tag });
      if (res.success && res.todo) {
        setTodos((prev) => [res.todo, ...prev]);
        setSaveStatus('saved');
      }
    } catch (error) {
      setSaveStatus('error');
      toast.error(error instanceof Error ? error.message : 'Could not add to-do.');
    }
  }, []);

  const toggleTodo = useCallback(
    async (todoId: string) => {
      const target = todos.find((t) => t.id === todoId);
      if (!target) return;
      const becomingDone = !target.done;
      if (becomingDone) setTeddyHopCounter((c) => c + 1);

      setTodos((prev) =>
        prev.map((t) =>
          t.id === todoId
            ? { ...t, done: becomingDone, doneDate: becomingDone ? todayKey : null }
            : t
        )
      );
      setSaveStatus('saving');

      try {
        const res = await todoService.toggleTodo(todoId, todayKey);
        if (res.success && res.todo) {
          setTodos((prev) => prev.map((t) => (t.id === todoId ? res.todo : t)));
          setSaveStatus('saved');
        }
      } catch (error) {
        setTodos((prev) => prev.map((t) => (t.id === todoId ? target : t)));
        setSaveStatus('error');
        toast.error(error instanceof Error ? error.message : 'Could not update to-do.');
      }
    },
    [todos, todayKey]
  );

  const deleteTodo = useCallback(
    async (todoId: string) => {
      const prevList = todos;
      setTodos((prev) => prev.filter((t) => t.id !== todoId));
      setSaveStatus('saving');
      try {
        await todoService.deleteTodo(todoId);
        setSaveStatus('saved');
      } catch (error) {
        setTodos(prevList);
        setSaveStatus('error');
        toast.error(error instanceof Error ? error.message : 'Could not delete to-do.');
      }
    },
    [todos]
  );

  // Dear Diary Debounced Auto-Save (only edits today's entry)
  const saveDiaryEntry = useCallback(
    (dateKey: string, entry: DiaryEntry) => {
      if (dateKey !== todayKey) return;

      setDiaryEntries((prev) => {
        const next = { ...prev };
        if (hasDiaryContent(entry)) {
          next[dateKey] = entry;
        } else {
          delete next[dateKey];
        }
        return next;
      });

      if (diaryDebounceRef.current) clearTimeout(diaryDebounceRef.current);
      setSaveStatus('saving');

      diaryDebounceRef.current = setTimeout(async () => {
        if (diaryAbortRef.current) diaryAbortRef.current.abort();
        const controller = new AbortController();
        diaryAbortRef.current = controller;
        try {
          await diaryService.saveDiaryEntry(dateKey, entry, controller.signal);
          setSaveStatus('saved');
        } catch (error) {
          if ((error as Error)?.name !== 'AbortError') {
            setSaveStatus('error');
          }
        }
      }, 650);
    },
    [todayKey]
  );

  return (
    <PlannerContext.Provider
      value={{
        diaryTitle,
        tasks,
        completions,
        todos,
        diaryEntries,
        isLoading,
        loadError,
        saveStatus,
        selectedMonth,
        selectedYear,
        todayKey,
        teddyHopCounter,
        scheduledToday,
        streakStats,
        setSelectedMonth,
        setSelectedYear,
        goToPrevMonth,
        goToNextMonth,
        retryLoad: () => void loadWorkspace(),
        updateDiaryTitle,
        finalizeDiaryTitle,
        addScheduledTask,
        softDeleteTask,
        restoreTask,
        toggleTodayTask,
        addTodo,
        toggleTodo,
        deleteTodo,
        saveDiaryEntry,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
};

export const usePlanner = (): PlannerContextValue => {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error('usePlanner must be used inside PlannerProvider');
  return ctx;
};
