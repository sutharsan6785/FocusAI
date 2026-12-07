import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Home,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  Settings,
  Sparkles,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import type {
  AiMessage,
  CalendarEvent,
  CalendarViewMode,
  Priority,
  Reminder,
  Task,
  TaskCategory,
  UserProfile,
  UserSettings,
  WorkspaceState,
  WorkspaceView,
} from './types/daymark';
import {
  formatLocalDate,
  formatPrettyDate,
  getInitials,
  getNextOccurrenceDate,
  offsetDate,
  uid,
} from './utils/dates';
import {
  computeProductivityReport,
  getCalendarItemsForDate,
  isReminderMissed,
} from './utils/productivity';
import { createInitialWorkspaceState } from './utils/seed';
import { LandingPage } from './components/LandingPage';
import { DashboardView } from './components/DashboardView';
import { TasksView } from './components/TasksView';
import { RemindersView } from './components/RemindersView';
import { CalendarView } from './components/CalendarView';
import { AnalyticsView } from './components/AnalyticsView';
import { AssistantView } from './components/AssistantView';
import { FocusView } from './components/FocusView';
import { SettingsView } from './components/SettingsView';
import {
  DayInspectorModal,
  EventModal,
  ReminderModal,
  TaskModal,
} from './components/WorkspaceModals';

const STORAGE_KEY = 'daymark_workspace_v2';

const VIEW_TITLES: Record<WorkspaceView, string> = {
  dashboard: 'Personal Dashboard',
  tasks: 'Task Management',
  reminders: 'Reminders',
  calendar: 'Personal Calendar',
  analytics: 'Productivity Analyser',
  assistant: 'Personal AI Assistant',
  focus: 'Focus & Time Management',
  settings: 'Profile & Settings',
};

interface ToastItem {
  id: string;
  message: string;
}

function loadInitialState(): WorkspaceState {
  const seed = createInitialWorkspaceState();
  let state = seed;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
      state = {
        ...seed,
        ...parsed,
        user: { ...seed.user, ...(parsed.user ?? {}) },
        settings: { ...seed.settings, ...(parsed.settings ?? {}) },
      };
    }
  } catch {
    // Fallback to seed state
  }

  // Support ?autostart=1 and optional ?view=... query parameters
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      state = { ...state, activeScreen: 'app' };
    }
    const requestedView = params.get('view') as WorkspaceView | null;
    if (requestedView && requestedView in VIEW_TITLES) {
      state = { ...state, activeScreen: 'app', activeView: requestedView };
    }
  } catch {
    // Ignore URL errors
  }

  return state;
}

export default function App() {
  const [state, setState] = useState<WorkspaceState>(loadInitialState);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  );

  // Calendar local navigation state
  const [calendarCursor, setCalendarCursor] = useState<string>(() => formatLocalDate());
  const [calendarMode, setCalendarMode] = useState<CalendarViewMode>(
    () => state.settings.defaultCalendarView
  );

  // Active modals
  const [taskModalState, setTaskModalState] = useState<{
    open: boolean;
    task: Task | null;
    defaultDate?: string;
  }>({ open: false, task: null });

  const [reminderModalState, setReminderModalState] = useState<{
    open: boolean;
    reminder: Reminder | null;
  }>({ open: false, reminder: null });

  const [eventModalState, setEventModalState] = useState<{
    open: boolean;
    event: CalendarEvent | null;
    defaultDate?: string;
  }>({ open: false, event: null });

  const [inspectDate, setInspectDate] = useState<string | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);

  const pushToast = (message: string) => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.settings.theme === 'dark');
  }, [state.settings.theme]);

  // Persist workspace to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Live clock + due reminder watcher
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      );

      const today = formatLocalDate(now);
      const hhmm = now.toTimeString().slice(0, 5);

      setState((prev) => {
        let triggeredTitle = '';
        let changed = false;
        const nextReminders = prev.reminders.map((r) => {
          if (!r.completed && !r.notified && r.date === today && r.time === hhmm) {
            changed = true;
            triggeredTitle = r.title;
            return { ...r, notified: true };
          }
          return r;
        });

        if (!changed) return prev;
        if (triggeredTitle) {
          pushToast(`Reminder due: ${triggeredTitle}`);
          if (
            prev.settings.browserNotifications &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            new Notification('Daymark Reminder', { body: triggeredTitle });
          }
        }
        return { ...prev, reminders: nextReminders };
      });
    };

    const intervalId = window.setInterval(tick, 15000);
    return () => window.clearInterval(intervalId);
  }, []);

  // Close notification popover on outside click
  useEffect(() => {
    if (!notifOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [notifOpen]);

  const weeklyReport = useMemo(
    () =>
      computeProductivityReport(
        state.tasks,
        state.events,
        state.focusSessions,
        'weekly'
      ),
    [state.tasks, state.events, state.focusSessions]
  );

  // Handlers
  const toggleTheme = () => {
    setState((prev) => {
      const nextTheme = prev.settings.theme === 'dark' ? 'light' : 'dark';
      return { ...prev, settings: { ...prev.settings, theme: nextTheme } };
    });
  };

  const enterWorkspace = (view: WorkspaceView = 'dashboard') => {
    setState((prev) => ({ ...prev, activeScreen: 'app', activeView: view }));
    window.scrollTo({ top: 0 });
  };

  const exitToLanding = () => {
    setState((prev) => ({ ...prev, activeScreen: 'landing' }));
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  const navigateView = (view: WorkspaceView) => {
    setState((prev) => ({ ...prev, activeView: view }));
    setMobileMenuOpen(false);
    setNotifOpen(false);
  };

  const handleSaveTask = (
    data: Omit<Task, 'id' | 'completed' | 'completedAt'>,
    editId?: string
  ) => {
    setState((prev) => {
      if (editId) {
        return {
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === editId ? { ...t, ...data } : t)),
        };
      }
      const created: Task = {
        id: uid('task'),
        ...data,
        completed: false,
        completedAt: null,
      };
      return { ...prev, tasks: [created, ...prev.tasks] };
    });
    pushToast(editId ? 'Task updated' : 'Task created');
  };

  const handleQuickAddTask = (payload: {
    title: string;
    priority: Priority;
    category: TaskCategory;
    dueTime: string;
  }) => {
    handleSaveTask({
      title: payload.title,
      description: '',
      priority: payload.priority,
      category: payload.category,
      dueDate: formatLocalDate(),
      dueTime: payload.dueTime,
    });
  };

  const handleToggleTask = (id: string) => {
    const today = formatLocalDate();
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? today : null,
            }
          : t
      ),
    }));
  };

  const handleDeleteTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
    pushToast('Task deleted');
  };

  const handleSaveReminder = (
    data: Omit<Reminder, 'id' | 'completed' | 'notified'>,
    editId?: string
  ) => {
    setState((prev) => {
      if (editId) {
        return {
          ...prev,
          reminders: prev.reminders.map((r) =>
            r.id === editId ? { ...r, ...data, notified: false } : r
          ),
        };
      }
      const created: Reminder = {
        id: uid('rem'),
        ...data,
        completed: false,
        notified: false,
      };
      return { ...prev, reminders: [created, ...prev.reminders] };
    });
    pushToast(editId ? 'Reminder updated' : 'Reminder scheduled');
  };

  const handleToggleReminder = (id: string) => {
    setState((prev) => {
      const target = prev.reminders.find((r) => r.id === id);
      if (!target) return prev;

      const updated = prev.reminders.map((r) =>
        r.id === id ? { ...r, completed: !r.completed } : r
      );

      // Automatically schedule next recurring occurrence when marking complete
      if (!target.completed && target.recurring !== 'none') {
        const nextDate = getNextOccurrenceDate(target.date, target.recurring);
        if (nextDate) {
          updated.push({
            ...target,
            id: uid('rem'),
            date: nextDate,
            completed: false,
            notified: false,
          });
        }
      }

      return { ...prev, reminders: updated };
    });
    pushToast('Reminder status updated');
  };

  const handleRescheduleReminder = (id: string) => {
    const tomorrow = offsetDate(1);
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === id ? { ...r, date: tomorrow, time: '09:00', notified: false } : r
      ),
    }));
    pushToast('Reminder moved to tomorrow at 09:00');
  };

  const handleDeleteReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
    pushToast('Reminder removed');
  };

  const handleRequestNotifications = () => {
    if (!('Notification' in window)) {
      pushToast('Browser notifications are not supported in this environment');
      return;
    }
    Notification.requestPermission().then((perm) => {
      const granted = perm === 'granted';
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, browserNotifications: granted },
      }));
      pushToast(
        granted
          ? 'Browser reminder alerts enabled'
          : 'Notification permission was not granted'
      );
    });
  };

  const handleSaveEvent = (data: Omit<CalendarEvent, 'id'>, editId?: string) => {
    setState((prev) => {
      if (editId) {
        return {
          ...prev,
          events: prev.events.map((e) => (e.id === editId ? { ...e, ...data } : e)),
        };
      }
      return {
        ...prev,
        events: [...prev.events, { id: uid('ev'), ...data }],
      };
    });
    pushToast(editId ? 'Event updated' : 'Event added to calendar');
  };

  const handleDeleteEvent = (id: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== id),
    }));
    pushToast('Event removed');
  };

  const handleLogFocusSession = (payload: {
    durationMinutes: number;
    taskId: string;
    taskTitle: string;
  }) => {
    setState((prev) => ({
      ...prev,
      focusSessions: [
        ...prev.focusSessions,
        {
          id: uid('focus'),
          date: formatLocalDate(),
          durationMinutes: payload.durationMinutes,
          taskId: payload.taskId,
          taskTitle: payload.taskTitle,
          mode: 'focus',
        },
      ],
    }));
    pushToast(`Logged ${payload.durationMinutes}-minute focus session`);
  };

  const handleAppendAiMessages = (msgs: AiMessage[]) => {
    setState((prev) => ({
      ...prev,
      aiMessages: [...prev.aiMessages, ...msgs],
    }));
  };

  const handleApplyAiProposal = (messageId: string) => {
    setState((prev) => {
      const msg = prev.aiMessages.find((m) => m.id === messageId);
      if (!msg || msg.applied) return prev;

      const addedTasks: Task[] = (msg.proposedTasks ?? []).map((t) => ({
        id: uid('task'),
        title: t.title,
        description: t.description || 'Planned with Daymark AI Assistant',
        category: t.category || 'Work',
        priority: t.priority || 'medium',
        dueDate: t.dueDate || formatLocalDate(),
        dueTime: t.dueTime || '',
        completed: false,
        completedAt: null,
      }));

      const addedEvents: CalendarEvent[] = (msg.proposedEvents ?? []).map((ev) => ({
        id: uid('ev'),
        title: ev.title,
        description: ev.description || 'Planned with Daymark AI Assistant',
        category: ev.category || 'Work',
        date: ev.date || formatLocalDate(),
        startTime: ev.startTime || '10:00',
        endTime: ev.endTime || '11:00',
      }));

      const addedReminders: Reminder[] = (msg.proposedReminders ?? []).map((r) => ({
        id: uid('rem'),
        title: r.title,
        description: r.description || 'Planned with Daymark AI Assistant',
        date: r.date || formatLocalDate(),
        time: r.time || '10:00',
        recurring: r.recurring || 'none',
        completed: false,
        notified: false,
      }));

      return {
        ...prev,
        tasks: [...addedTasks, ...prev.tasks],
        events: [...prev.events, ...addedEvents],
        reminders: [...addedReminders, ...prev.reminders],
        aiMessages: prev.aiMessages.map((m) =>
          m.id === messageId ? { ...m, applied: true } : m
        ),
      };
    });
    pushToast('Schedule added to your tasks, calendar, and reminders');
  };

  const handleClearAiChat = () => {
    setState((prev) => ({
      ...prev,
      aiMessages: prev.aiMessages.slice(0, 1),
    }));
  };

  const handleSaveProfile = (profile: UserProfile) => {
    setState((prev) => ({ ...prev, user: profile }));
    pushToast('Profile saved');
  };

  const handleUpdateSettings = (patch: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
    if (patch.defaultCalendarView) {
      setCalendarMode(patch.defaultCalendarView);
    }
    pushToast('Preference updated');
  };

  const handleExportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daymark-workspace-${formatLocalDate()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Workspace backup exported');
  };

  const handleResetWorkspace = () => {
    const fresh = createInitialWorkspaceState();
    setState({
      ...fresh,
      activeScreen: 'app',
      activeView: 'settings',
      settings: { ...fresh.settings, theme: state.settings.theme },
    });
    pushToast('Sample workspace restored');
  };

  // Landing screen
  if (state.activeScreen === 'landing') {
    return (
      <LandingPage
        theme={state.settings.theme}
        onToggleTheme={toggleTheme}
        onEnterWorkspace={enterWorkspace}
      />
    );
  }

  // Workspace navigation counts
  const pendingTaskCount = state.tasks.filter((t) => !t.completed).length;
  const activeReminderCount = state.reminders.filter((r) => !r.completed).length;
  const today = formatLocalDate();
  const nowTime = new Date().toTimeString().slice(0, 5);
  const missedReminders = state.reminders.filter((r) =>
    isReminderMissed(r, today, nowTime)
  );
  const todayReminders = state.reminders.filter(
    (r) => !r.completed && r.date === today && !isReminderMissed(r, today, nowTime)
  );

  const navGroups: Array<{
    label: string;
    items: Array<{
      view: WorkspaceView;
      label: string;
      icon: typeof LayoutDashboard;
      count?: number;
    }>;
  }> = [
    {
      label: 'Workspace',
      items: [
        { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { view: 'tasks', label: 'Tasks', icon: CheckCircle2, count: pendingTaskCount },
        { view: 'reminders', label: 'Reminders', icon: Bell, count: activeReminderCount },
        { view: 'calendar', label: 'Calendar', icon: Calendar },
      ],
    },
    {
      label: 'Intelligence & Focus',
      items: [
        { view: 'analytics', label: 'Productivity Analyser', icon: BarChart3 },
        { view: 'assistant', label: 'AI Assistant', icon: Sparkles },
        { view: 'focus', label: 'Focus Timer', icon: Timer },
      ],
    },
    {
      label: 'Account',
      items: [{ view: 'settings', label: 'Profile & Settings', icon: Settings }],
    },
  ];

  return (
    <div className="min-h-screen flex bg-[#FAFAFC] dark:bg-[#090E1A] text-[#111827] dark:text-[#F8FAFC] transition-colors duration-200">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/45 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Workspace Sidebar */}
      <aside
        aria-label="Workspace navigation"
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1425] flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-14 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={exitToLanding}
            aria-label="Daymark homepage"
            className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-slate-900 dark:text-white"
          >
            <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white inline-flex items-center justify-center">
              <Check className="w-4 h-4 stroke-[2.5]" />
            </span>
            Daymark
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={exitToLanding}
              aria-label="Return to homepage"
              title="Homepage"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Home className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 lg:hidden"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="px-3 mb-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = state.activeView === item.view;
                  return (
                    <button
                      key={item.view}
                      type="button"
                      onClick={() => navigateView(item.view)}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors ${
                        active
                          ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 truncate">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.count === 'number' && (
                        <span className="font-mono tabular-nums text-xs text-slate-400 dark:text-slate-500">
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => navigateView('settings')}
            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100/80 dark:hover:bg-slate-800/60 transition-colors text-left"
          >
            <span className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-display text-xs font-semibold flex items-center justify-center shrink-0">
              {getInitials(state.user.name)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {state.user.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {state.user.role}
              </p>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Sticky Topbar */}
        <header className="sticky top-0 z-30 h-14 px-4 sm:px-7 border-b border-slate-200 dark:border-slate-800 bg-[#FAFAFC]/90 dark:bg-[#090E1A]/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display text-sm font-semibold text-slate-900 dark:text-white truncate">
              {VIEW_TITLES[state.activeView]}
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
              /
            </span>
            <span className="hidden sm:inline font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}{' '}
              · {clockText}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTaskModalState({ open: true, task: null })}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              New Task
            </button>

            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label={
                  missedReminders.length > 0
                    ? `Open notifications (${missedReminders.length} missed)`
                    : 'Open notifications'
                }
                aria-expanded={notifOpen}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {missedReminders.length > 0 && (
                  <span className="font-mono tabular-nums text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    {missedReminders.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] shadow-xl p-4 z-50">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-display text-xs font-semibold text-slate-900 dark:text-white">
                      Reminders &amp; Alerts
                    </span>
                    <button
                      type="button"
                      onClick={() => navigateView('reminders')}
                      className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      View all
                    </button>
                  </div>

                  <div className="mt-3 space-y-3 max-h-72 overflow-y-auto">
                    {missedReminders.length > 0 && (
                      <div>
                        <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 mb-1.5">
                          Missed ({missedReminders.length})
                        </p>
                        <div className="space-y-1.5">
                          {missedReminders.map((r) => (
                            <div
                              key={r.id}
                              className="p-2.5 rounded-lg bg-rose-50/70 dark:bg-rose-500/10 border border-rose-200/70 dark:border-rose-500/20 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                                  {r.title}
                                </p>
                                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                  {formatPrettyDate(r.date)} · {r.time}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleToggleReminder(r.id)}
                                className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                              >
                                Done
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                        Today ({todayReminders.length})
                      </p>
                      {todayReminders.length > 0 ? (
                        <div className="space-y-1.5">
                          {todayReminders.map((r) => (
                            <div
                              key={r.id}
                              className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1222] border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                                  {r.title}
                                </p>
                                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                  {r.time}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleToggleReminder(r.id)}
                                className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                              >
                                Done
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 dark:text-slate-500 py-1">
                          No remaining reminders today.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                state.settings.theme === 'dark'
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {state.settings.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </header>

        {/* Workspace Active View */}
        <main className="flex-1 p-4 sm:p-7 max-w-[1220px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={state.activeView}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {state.activeView === 'dashboard' && (
                <DashboardView
                  user={state.user}
                  tasks={state.tasks}
                  reminders={state.reminders}
                  events={state.events}
                  focusSessions={state.focusSessions}
                  weeklyReport={weeklyReport}
                  onQuickAddTask={handleQuickAddTask}
                  onToggleTask={handleToggleTask}
                  onEditTask={(task) => setTaskModalState({ open: true, task })}
                  onDeleteTask={handleDeleteTask}
                  onToggleReminder={handleToggleReminder}
                  onOpenNewEvent={() =>
                    setEventModalState({ open: true, event: null, defaultDate: today })
                  }
                  onNavigate={navigateView}
                />
              )}

              {state.activeView === 'tasks' && (
                <TasksView
                  tasks={state.tasks}
                  onOpenNewTask={() => setTaskModalState({ open: true, task: null })}
                  onEditTask={(task) => setTaskModalState({ open: true, task })}
                  onToggleTask={handleToggleTask}
                  onDeleteTask={handleDeleteTask}
                />
              )}

              {state.activeView === 'reminders' && (
                <RemindersView
                  reminders={state.reminders}
                  browserNotificationsEnabled={state.settings.browserNotifications}
                  onRequestNotifications={handleRequestNotifications}
                  onOpenNewReminder={() =>
                    setReminderModalState({ open: true, reminder: null })
                  }
                  onEditReminder={(reminder) =>
                    setReminderModalState({ open: true, reminder })
                  }
                  onToggleReminder={handleToggleReminder}
                  onRescheduleReminder={handleRescheduleReminder}
                  onDeleteReminder={handleDeleteReminder}
                />
              )}

              {state.activeView === 'calendar' && (
                <CalendarView
                  events={state.events}
                  tasks={state.tasks}
                  reminders={state.reminders}
                  weekStartsOn={state.settings.weekStartsOn}
                  defaultView={state.settings.defaultCalendarView}
                  cursorDate={calendarCursor}
                  viewMode={calendarMode}
                  onChangeCursorDate={setCalendarCursor}
                  onChangeViewMode={setCalendarMode}
                  onOpenNewEvent={(dateStr) =>
                    setEventModalState({ open: true, event: null, defaultDate: dateStr })
                  }
                  onInspectDay={(dateStr) => setInspectDate(dateStr)}
                  onDeleteEvent={handleDeleteEvent}
                />
              )}

              {state.activeView === 'analytics' && (
                <AnalyticsView
                  tasks={state.tasks}
                  events={state.events}
                  focusSessions={state.focusSessions}
                />
              )}

              {state.activeView === 'assistant' && (
                <AssistantView
                  state={state}
                  onAppendMessages={handleAppendAiMessages}
                  onApplyProposal={handleApplyAiProposal}
                  onClearChat={handleClearAiChat}
                />
              )}

              {state.activeView === 'focus' && (
                <FocusView
                  tasks={state.tasks}
                  focusSessions={state.focusSessions}
                  soundEnabled={state.settings.soundChimes}
                  onLogFocusSession={handleLogFocusSession}
                />
              )}

              {state.activeView === 'settings' && (
                <SettingsView
                  user={state.user}
                  settings={state.settings}
                  onSaveProfile={handleSaveProfile}
                  onUpdateSettings={handleUpdateSettings}
                  onRequestBrowserNotifications={handleRequestNotifications}
                  onExportData={handleExportData}
                  onResetWorkspace={handleResetWorkspace}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Modals */}
      {taskModalState.open && (
        <TaskModal
          task={taskModalState.task}
          defaultDate={taskModalState.defaultDate}
          onClose={() => setTaskModalState({ open: false, task: null })}
          onSave={handleSaveTask}
        />
      )}

      {reminderModalState.open && (
        <ReminderModal
          reminder={reminderModalState.reminder}
          onClose={() => setReminderModalState({ open: false, reminder: null })}
          onSave={handleSaveReminder}
        />
      )}

      {eventModalState.open && (
        <EventModal
          event={eventModalState.event}
          defaultDate={eventModalState.defaultDate}
          onClose={() => setEventModalState({ open: false, event: null })}
          onSave={handleSaveEvent}
        />
      )}

      {inspectDate && (
        <DayInspectorModal
          dateStr={inspectDate}
          items={getCalendarItemsForDate(
            inspectDate,
            state.events,
            state.tasks,
            state.reminders
          )}
          onClose={() => setInspectDate(null)}
          onOpenDayView={() => {
            setCalendarCursor(inspectDate);
            setCalendarMode('day');
            setInspectDate(null);
          }}
          onAddEvent={() => {
            const target = inspectDate;
            setInspectDate(null);
            setEventModalState({ open: true, event: null, defaultDate: target });
          }}
          onDeleteEvent={handleDeleteEvent}
        />
      )}

      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.16 }}
              className="pointer-events-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10182B] shadow-lg px-4 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 flex items-center gap-2"
            >
              <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
