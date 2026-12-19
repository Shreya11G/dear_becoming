import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { toast } from 'react-toastify';
import { APP_NAME, MAX_YEAR, MIN_YEAR } from '../constants/dates.constants';
import { analyticsService } from '../services/analyticsService';
import { diaryService } from '../services/diaryService';
import type { CreateTaskPayload } from '../services/taskService';
import { taskService } from '../services/taskService';
import { todayService } from '../services/todayService';
import { todoService } from '../services/todoService';
import type {
  CompletionMap,
  DiaryEntry,
  DiaryMap,
  MonthBadgeStatus,
  ScheduledTask,
  StreakBadge,
  StreakStats,
  TodoItem,
  TodoTag,
  YearBadgeStatus,
} from '../types/planner.types';
import { getEffectiveToday, getTodayKey } from '../utils/dateUtils';
import { getTasksForDate, isTaskScheduledForDate } from '../utils/scheduleUtils';
import {
  calculateStreakStats,
  evaluateYearBadges,
  hasDiaryContent,
} from '../utils/streakUtils';
import { useAuth } from './AuthContext';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface WorkspaceState {
  tasks: ScheduledTask[];
  completions: CompletionMap;
  todos: TodoItem[];
  diaryEntries: DiaryMap;
  badges: StreakBadge[];
  isLoading: boolean;
  loadError: string | null;
  saveStatus: SaveStatus;
}

type WorkspaceAction =
  | { type: 'RESET' }
  | { type: 'LOAD_START' }
  | {
      type: 'LOAD_SUCCESS';
      tasks: ScheduledTask[];
      completions: CompletionMap;
      todos: TodoItem[];
      diaryEntries: DiaryMap;
      badges: StreakBadge[];
    }
  | { type: 'LOAD_ERROR'; error: string }
  | { type: 'SET_SAVE_STATUS'; status: SaveStatus }
  | { type: 'SET_BADGES'; badges: StreakBadge[] }
  | { type: 'UPDATE_TASKS'; updater: (prev: ScheduledTask[]) => ScheduledTask[] }
  | { type: 'UPDATE_COMPLETIONS'; updater: (prev: CompletionMap) => CompletionMap }
  | { type: 'UPDATE_TODOS'; updater: (prev: TodoItem[]) => TodoItem[] }
  | { type: 'UPDATE_DIARY_ENTRIES'; updater: (prev: DiaryMap) => DiaryMap };

const emptyWorkspaceState: WorkspaceState = {
  tasks: [],
  completions: {},
  todos: [],
  diaryEntries: {},
  badges: [],
  isLoading: false,
  loadError: null,
  saveStatus: 'idle',
};

function workspaceReducer(state: WorkspaceState, action: WorkspaceAction): WorkspaceState {
  switch (action.type) {
    case 'RESET':
      return emptyWorkspaceState;
    case 'LOAD_START':
      return {
        ...state,
        isLoading: true,
        loadError: null,
      };
    case 'LOAD_SUCCESS':
      return {
        ...state,
        tasks: action.tasks,
        completions: { ...state.completions, ...action.completions },
        todos: action.todos,
        diaryEntries: { ...state.diaryEntries, ...action.diaryEntries },
        badges: action.badges,
        isLoading: false,
        loadError: null,
        saveStatus: 'idle',
      };
    case 'LOAD_ERROR':
      return { ...state, isLoading: false, loadError: action.error };
    case 'SET_SAVE_STATUS':
      return { ...state, saveStatus: action.status };
    case 'SET_BADGES':
      return { ...state, badges: action.badges };
    case 'UPDATE_TASKS':
      return { ...state, tasks: action.updater(state.tasks) };
    case 'UPDATE_COMPLETIONS':
      return { ...state, completions: action.updater(state.completions) };
    case 'UPDATE_TODOS':
      return { ...state, todos: action.updater(state.todos) };
    case 'UPDATE_DIARY_ENTRIES':
      return { ...state, diaryEntries: action.updater(state.diaryEntries) };
  }
}

interface PlannerContextValue {
  diaryTitle: string;
  tasks: ScheduledTask[];
  completions: CompletionMap;
  todos: TodoItem[];
  diaryEntries: DiaryMap;
  badges: StreakBadge[];
  monthBadges: MonthBadgeStatus[];
  yearBadgeStatus: YearBadgeStatus;
  todayMonthBadges: MonthBadgeStatus[];
  todayYearBadgeStatus: YearBadgeStatus;
  isLoading: boolean;
  loadError: string | null;
  saveStatus: SaveStatus;
  selectedMonth: number;
  selectedYear: number;
  todayKey: string;
  teddyHopCounter: number;
  scheduledToday: ScheduledTask[];
  streakStats: StreakStats;
  todayScheduledDoneCount: number;
  todayScheduledTotalCount: number;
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

  const [todayKey, setTodayKey] = useState<string>(getTodayKey);
  const [selectedMonth, setSelectedMonthState] = useState<number>(initialDate.getMonth());
  const [selectedYear, setSelectedYearState] = useState<number>(
    Math.min(MAX_YEAR, Math.max(MIN_YEAR, initialDate.getFullYear()))
  );
  const [teddyHopCounter, setTeddyHopCounter] = useState<number>(0);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  const syncedDiaryTitle = isLoggedin ? userData?.diaryTitle || APP_NAME : APP_NAME;
  const [diaryTitleOverride, setDiaryTitleOverride] = useState<string | null>(null);
  const diaryTitle = isLoggedin ? (diaryTitleOverride ?? syncedDiaryTitle) : APP_NAME;

  const [workspace, dispatch] = useReducer(
    workspaceReducer,
    isLoggedin,
    (loggedIn): WorkspaceState => ({
      ...emptyWorkspaceState,
      isLoading: loggedIn,
    })
  );

  const [prevLoggedin, setPrevLoggedin] = useState<boolean>(isLoggedin);
  const [prevSelectedYear, setPrevSelectedYear] = useState<number>(selectedYear);

  if (isLoggedin !== prevLoggedin) {
    setPrevLoggedin(isLoggedin);
    setDiaryTitleOverride(null);
    dispatch({ type: isLoggedin ? 'LOAD_START' : 'RESET' });
  }

  if (selectedYear !== prevSelectedYear) {
    setPrevSelectedYear(selectedYear);
    if (isLoggedin) {
      dispatch({ type: 'LOAD_START' });
    }
  }

  const diaryDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const diaryAbortRef = useRef<AbortController | null>(null);
  const titleDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const syncedBadgeKeysRef = useRef<Set<string>>(new Set());

  // Keep todayKey fresh if left open past the 5:00 AM daily rollover
  useEffect(() => {
    const interval = setInterval(() => {
      const fresh = getTodayKey();
      setTodayKey((prev) => (prev === fresh ? prev : fresh));
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  const todayYear = Number(todayKey.slice(0, 4));

  // Load full workspace from PostgreSQL when user logs in or switches year
  useEffect(() => {
    if (!isLoggedin) {
      syncedBadgeKeysRef.current.clear();
      if (diaryDebounceRef.current) clearTimeout(diaryDebounceRef.current);
      if (titleDebounceRef.current) clearTimeout(titleDebounceRef.current);
      return;
    }

    let cancelled = false;

    const fetchWorkspace = async () => {
      try {
        const [tasksRes, completionsRes, todosRes, diaryRes, badgesRes, todayCompletionsRes] =
          await Promise.all([
            taskService.getTasks(),
            analyticsService.getCompletionsByYear(selectedYear),
            todoService.getTodos(),
            diaryService.getDiaryEntries(selectedYear),
            analyticsService.getBadges(),
            selectedYear !== todayYear ? analyticsService.getCompletionsByYear(todayYear) : null,
          ]);

        if (cancelled) return;

        dispatch({
          type: 'LOAD_SUCCESS',
          tasks: tasksRes.tasks || [],
          completions: {
            ...(completionsRes.completions || {}),
            ...(todayCompletionsRes?.completions || {}),
          },
          todos: todosRes.todos || [],
          diaryEntries: diaryRes.diary || {},
          badges: badgesRes.badges || [],
        });
      } catch (error) {
        if (!cancelled) {
          dispatch({
            type: 'LOAD_ERROR',
            error: error instanceof Error ? error.message : 'Could not sync your workspace.',
          });
        }
      }
    };

    void fetchWorkspace();

    return () => {
      cancelled = true;
      if (diaryDebounceRef.current) clearTimeout(diaryDebounceRef.current);
      if (titleDebounceRef.current) clearTimeout(titleDebounceRef.current);
      if (diaryAbortRef.current) diaryAbortRef.current.abort();
    };
  }, [isLoggedin, selectedYear, todayYear, reloadNonce]);

  const retryLoad = useCallback(() => {
    if (!isLoggedin) return;
    dispatch({ type: 'LOAD_START' });
    setReloadNonce((n) => n + 1);
  }, [dispatch, isLoggedin]);

  // Computed Today & Strict 100% Streak Stats
  const scheduledToday = useMemo(
    () => getTasksForDate(workspace.tasks, workspace.completions, todayKey, todayKey),
    [workspace.tasks, workspace.completions, todayKey]
  );

  const streakStats = useMemo(
    () => calculateStreakStats(workspace.tasks, workspace.completions, todayKey),
    [workspace.tasks, workspace.completions, todayKey]
  );

  // Evaluate Monthly & Yearly Streak Badges for selectedYear and todayYear
  const selectedYearEvaluation = useMemo(
    () =>
      evaluateYearBadges(
        selectedYear,
        workspace.tasks,
        workspace.completions,
        todayKey,
        workspace.badges
      ),
    [selectedYear, workspace.tasks, workspace.completions, todayKey, workspace.badges]
  );

  const todayYearEvaluation = useMemo(() => {
    if (todayYear === selectedYear) return selectedYearEvaluation;
    return evaluateYearBadges(
      todayYear,
      workspace.tasks,
      workspace.completions,
      todayKey,
      workspace.badges
    );
  }, [todayYear, selectedYear, selectedYearEvaluation, workspace.tasks, workspace.completions, todayKey, workspace.badges]);

  // Persist any newly unlocked badges permanently to Neon Postgres
  useEffect(() => {
    if (!isLoggedin || workspace.isLoading) return;

    const combined = [
      ...selectedYearEvaluation.newlyEarned,
      ...(todayYear !== selectedYear ? todayYearEvaluation.newlyEarned : []),
    ];

    const pendingToUnlock = combined.filter((b) => {
      if (syncedBadgeKeysRef.current.has(b.badgeKey)) return false;
      return !workspace.badges.some((existing) => existing.badgeKey === b.badgeKey);
    });

    if (pendingToUnlock.length === 0) return;

    for (const b of pendingToUnlock) {
      syncedBadgeKeysRef.current.add(b.badgeKey);
    }

    let cancelled = false;
    const syncBadges = async () => {
      try {
        const res = await analyticsService.unlockBadges(pendingToUnlock);
        if (cancelled) return;
        if (res.success && res.badges) {
          dispatch({ type: 'SET_BADGES', badges: res.badges });
          for (const unlocked of res.newlyUnlocked || []) {
            toast.success(
              unlocked.badgeType === 'yearly'
                ? `Full-Year Streak Badge Unlocked: "${unlocked.label}"!`
                : `Monthly Streak Badge Unlocked: "${unlocked.label}"!`
            );
          }
        }
      } catch {
        for (const b of pendingToUnlock) {
          syncedBadgeKeysRef.current.delete(b.badgeKey);
        }
      }
    };

    void syncBadges();
    return () => {
      cancelled = true;
    };
  }, [
    isLoggedin,
    workspace.isLoading,
    workspace.badges,
    selectedYear,
    todayYear,
    selectedYearEvaluation,
    todayYearEvaluation,
  ]);

  // Month & Year Clamped Navigation
  const setSelectedMonth = useCallback(
    (month: number) => {
      setSelectedMonthState(Math.max(0, Math.min(11, month)));
    },
    [setSelectedMonthState]
  );

  const setSelectedYear = useCallback(
    (year: number) => {
      setSelectedYearState(Math.max(MIN_YEAR, Math.min(MAX_YEAR, year)));
    },
    [setSelectedYearState]
  );

  const goToPrevMonth = useCallback(() => {
    if (selectedMonth === 0) {
      if (selectedYear > MIN_YEAR) {
        setSelectedYearState(selectedYear - 1);
        setSelectedMonthState(11);
      }
    } else {
      setSelectedMonthState(selectedMonth - 1);
    }
  }, [selectedMonth, selectedYear, setSelectedMonthState, setSelectedYearState]);

  const goToNextMonth = useCallback(() => {
    if (selectedMonth === 11) {
      if (selectedYear < MAX_YEAR) {
        setSelectedYearState(selectedYear + 1);
        setSelectedMonthState(0);
      }
    } else {
      setSelectedMonthState(selectedMonth + 1);
    }
  }, [selectedMonth, selectedYear, setSelectedMonthState, setSelectedYearState]);

  // Editable Header Title (allows clearing while typing, falls back onBlur)
  const updateDiaryTitle = useCallback(
    (nextTitle: string) => {
      setDiaryTitleOverride(nextTitle);
      if (titleDebounceRef.current) clearTimeout(titleDebounceRef.current);
      const trimmed = nextTitle.trim();
      if (!trimmed || !isLoggedin) return;
      dispatch({ type: 'SET_SAVE_STATUS', status: 'saving' });
      titleDebounceRef.current = setTimeout(async () => {
        const ok = await updateProfile({ diaryTitle: trimmed });
        dispatch({ type: 'SET_SAVE_STATUS', status: ok ? 'saved' : 'error' });
        if (ok) setDiaryTitleOverride(null);
      }, 600);
    },
    [dispatch, isLoggedin, setDiaryTitleOverride, updateProfile]
  );

  const finalizeDiaryTitle = useCallback(() => {
    if (!diaryTitle.trim()) {
      if (titleDebounceRef.current) clearTimeout(titleDebounceRef.current);
      setDiaryTitleOverride(null);
      if (isLoggedin && syncedDiaryTitle !== APP_NAME) {
        dispatch({ type: 'SET_SAVE_STATUS', status: 'saving' });
        void updateProfile({ diaryTitle: APP_NAME }).then((ok) => {
          dispatch({ type: 'SET_SAVE_STATUS', status: ok ? 'saved' : 'error' });
        });
      }
    }
  }, [diaryTitle, dispatch, isLoggedin, setDiaryTitleOverride, syncedDiaryTitle, updateProfile]);

  // Planner: Create Daily / Custom Days / Specific Date Task
  const addScheduledTask = useCallback(
    async (payload: CreateTaskPayload): Promise<boolean> => {
      dispatch({ type: 'SET_SAVE_STATUS', status: 'saving' });
      try {
        const res = await taskService.createTask(payload);
        if (res.success && res.task) {
          dispatch({ type: 'UPDATE_TASKS', updater: (prev) => [res.task, ...prev] });
          dispatch({ type: 'SET_SAVE_STATUS', status: 'saved' });
          const dueToday = isTaskScheduledForDate(res.task, todayKey);
          toast.success(
            dueToday
              ? `Added "${res.task.name}" — now showing in Today's Tasks!`
              : `Scheduled "${res.task.name}" in Planner!`
          );
          return true;
        }
        dispatch({ type: 'SET_SAVE_STATUS', status: 'error' });
        return false;
      } catch (error) {
        dispatch({ type: 'SET_SAVE_STATUS', status: 'error' });
        toast.error(error instanceof Error ? error.message : 'Could not add task.');
        return false;
      }
    },
    [dispatch, todayKey]
  );

  // Planner: History-Preserving Soft Delete
  const softDeleteTask = useCallback(
    async (taskId: string) => {
      dispatch({ type: 'SET_SAVE_STATUS', status: 'saving' });
      try {
        const res = await taskService.softDeleteTask(taskId);
        if (res.success && res.task) {
          dispatch({
            type: 'UPDATE_TASKS',
            updater: (prev) => prev.map((t) => (t.id === taskId ? res.task : t)),
          });
          dispatch({ type: 'SET_SAVE_STATUS', status: 'saved' });
          toast.info(`Archived "${res.task.name}" — past completion history preserved.`);
        }
      } catch (error) {
        dispatch({ type: 'SET_SAVE_STATUS', status: 'error' });
        toast.error(error instanceof Error ? error.message : 'Could not archive task.');
      }
    },
    [dispatch]
  );

  // Planner: Restore Archived Task
  const restoreTask = useCallback(
    async (taskId: string) => {
      dispatch({ type: 'SET_SAVE_STATUS', status: 'saving' });
      try {
        const res = await taskService.restoreTask(taskId);
        if (res.success && res.task) {
          dispatch({
            type: 'UPDATE_TASKS',
            updater: (prev) => prev.map((t) => (t.id === taskId ? res.task : t)),
          });
          dispatch({ type: 'SET_SAVE_STATUS', status: 'saved' });
          toast.success(`Restored "${res.task.name}" to your schedule.`);
        }
      } catch (error) {
        dispatch({ type: 'SET_SAVE_STATUS', status: 'error' });
        toast.error(error instanceof Error ? error.message : 'Could not restore task.');
      }
    },
    [dispatch]
  );

  // Today: Toggle Scheduled Task Completion with Optimistic UI & 100% Streak Feedback
  const toggleTodayTask = useCallback(
    async (taskId: string) => {
      const prevIds = workspace.completions[todayKey] || [];
      const wasDone = prevIds.includes(taskId);
      const optimisticIds = wasDone
        ? prevIds.filter((id) => id !== taskId)
        : [...prevIds, taskId];

      const total = scheduledToday.length;
      const prevDoneCount = scheduledToday.filter((t) => prevIds.includes(t.id)).length;
      const nextDoneCount = scheduledToday.filter((t) => optimisticIds.includes(t.id)).length;

      dispatch({
        type: 'UPDATE_COMPLETIONS',
        updater: (prev) => ({ ...prev, [todayKey]: optimisticIds }),
      });
      if (!wasDone) setTeddyHopCounter((c) => c + 1);
      dispatch({ type: 'SET_SAVE_STATUS', status: 'saving' });

      try {
        const res = await todayService.toggleCompletion(todayKey, taskId);
        if (res.success) {
          dispatch({
            type: 'UPDATE_COMPLETIONS',
            updater: (prev) => ({ ...prev, [todayKey]: res.completedTaskIds }),
          });
          dispatch({ type: 'SET_SAVE_STATUS', status: 'saved' });

          if (!wasDone && total > 0 && nextDoneCount === total) {
            toast.success(`All ${total}/${total} tasks done! Teddy is jumping with joy!`);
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
        dispatch({
          type: 'UPDATE_COMPLETIONS',
          updater: (prev) => ({ ...prev, [todayKey]: prevIds }),
        });
        dispatch({ type: 'SET_SAVE_STATUS', status: 'error' });
        toast.error(error instanceof Error ? error.message : 'Could not update task.');
      }
    },
    [dispatch, workspace.completions, scheduledToday, todayKey]
  );

  // Anytime To-Do List Actions
  const addTodo = useCallback(
    async (text: string, tag: TodoTag) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      dispatch({ type: 'SET_SAVE_STATUS', status: 'saving' });
      try {
        const res = await todoService.createTodo({ text: trimmed, tag });
        if (res.success && res.todo) {
          dispatch({ type: 'UPDATE_TODOS', updater: (prev) => [res.todo, ...prev] });
          dispatch({ type: 'SET_SAVE_STATUS', status: 'saved' });
        }
      } catch (error) {
        dispatch({ type: 'SET_SAVE_STATUS', status: 'error' });
        toast.error(error instanceof Error ? error.message : 'Could not add to-do.');
      }
    },
    [dispatch]
  );

  const toggleTodo = useCallback(
    async (todoId: string) => {
      const target = workspace.todos.find((t) => t.id === todoId);
      if (!target) return;
      const becomingDone = !target.done;
      if (becomingDone) setTeddyHopCounter((c) => c + 1);

      dispatch({
        type: 'UPDATE_TODOS',
        updater: (prev) =>
          prev.map((t) =>
            t.id === todoId
              ? { ...t, done: becomingDone, doneDate: becomingDone ? todayKey : null }
              : t
          ),
      });
      dispatch({ type: 'SET_SAVE_STATUS', status: 'saving' });

      try {
        const res = await todoService.toggleTodo(todoId, todayKey);
        if (res.success && res.todo) {
          dispatch({
            type: 'UPDATE_TODOS',
            updater: (prev) => prev.map((t) => (t.id === todoId ? res.todo : t)),
          });
          dispatch({ type: 'SET_SAVE_STATUS', status: 'saved' });
        }
      } catch (error) {
        dispatch({
          type: 'UPDATE_TODOS',
          updater: (prev) => prev.map((t) => (t.id === todoId ? target : t)),
        });
        dispatch({ type: 'SET_SAVE_STATUS', status: 'error' });
        toast.error(error instanceof Error ? error.message : 'Could not update to-do.');
      }
    },
    [dispatch, workspace.todos, todayKey]
  );

  const deleteTodo = useCallback(
    async (todoId: string) => {
      const prevList = workspace.todos;
      dispatch({
        type: 'UPDATE_TODOS',
        updater: (prev) => prev.filter((t) => t.id !== todoId),
      });
      dispatch({ type: 'SET_SAVE_STATUS', status: 'saving' });
      try {
        await todoService.deleteTodo(todoId);
        dispatch({ type: 'SET_SAVE_STATUS', status: 'saved' });
      } catch (error) {
        dispatch({ type: 'UPDATE_TODOS', updater: () => prevList });
        dispatch({ type: 'SET_SAVE_STATUS', status: 'error' });
        toast.error(error instanceof Error ? error.message : 'Could not delete to-do.');
      }
    },
    [dispatch, workspace.todos]
  );

  // Dear Diary Debounced Auto-Save (only edits today's entry)
  const saveDiaryEntry = useCallback(
    (dateKey: string, entry: DiaryEntry) => {
      if (dateKey !== todayKey) return;

      dispatch({
        type: 'UPDATE_DIARY_ENTRIES',
        updater: (prev) => {
          const next = { ...prev };
          if (hasDiaryContent(entry)) {
            next[dateKey] = entry;
          } else {
            delete next[dateKey];
          }
          return next;
        },
      });

      if (diaryDebounceRef.current) clearTimeout(diaryDebounceRef.current);
      dispatch({ type: 'SET_SAVE_STATUS', status: 'saving' });

      diaryDebounceRef.current = setTimeout(async () => {
        if (diaryAbortRef.current) diaryAbortRef.current.abort();
        const controller = new AbortController();
        diaryAbortRef.current = controller;
        try {
          await diaryService.saveDiaryEntry(dateKey, entry, controller.signal);
          dispatch({ type: 'SET_SAVE_STATUS', status: 'saved' });
        } catch (error) {
          if ((error as Error)?.name !== 'AbortError') {
            dispatch({ type: 'SET_SAVE_STATUS', status: 'error' });
          }
        }
      }, 650);
    },
    [dispatch, todayKey]
  );

  return (
    <PlannerContext.Provider
      value={{
        diaryTitle,
        tasks: workspace.tasks,
        completions: workspace.completions,
        todos: workspace.todos,
        diaryEntries: workspace.diaryEntries,
        badges: workspace.badges,
        monthBadges: selectedYearEvaluation.months,
        yearBadgeStatus: selectedYearEvaluation.yearStatus,
        todayMonthBadges: todayYearEvaluation.months,
        todayYearBadgeStatus: todayYearEvaluation.yearStatus,
        isLoading: workspace.isLoading,
        loadError: workspace.loadError,
        saveStatus: workspace.saveStatus,
        selectedMonth,
        selectedYear,
        todayKey,
        teddyHopCounter,
        scheduledToday,
        streakStats,
        todayScheduledDoneCount: streakStats.todayDoneCount,
        todayScheduledTotalCount: streakStats.todayTotalCount,
        setSelectedMonth,
        setSelectedYear,
        goToPrevMonth,
        goToNextMonth,
        retryLoad,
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

// eslint-disable-next-line react-refresh/only-export-components
export const usePlanner = (): PlannerContextValue => {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error('usePlanner must be used inside PlannerProvider');
  return ctx;
};
