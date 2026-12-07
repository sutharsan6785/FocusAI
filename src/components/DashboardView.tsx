import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  Pencil,
  Plus,
  Sparkles,
  Timer,
  Trash2,
} from 'lucide-react';
import type {
  CalendarEvent,
  FocusSession,
  Priority,
  ProductivityReport,
  Reminder,
  Task,
  TaskCategory,
  UserProfile,
  WorkspaceView,
} from '../types/daymark';
import { formatLocalDate, formatPrettyDate, formatTime12h } from '../utils/dates';
import { getCalendarItemsForDate } from '../utils/productivity';

interface DashboardViewProps {
  user: UserProfile;
  tasks: Task[];
  reminders: Reminder[];
  events: CalendarEvent[];
  focusSessions: FocusSession[];
  weeklyReport: ProductivityReport;
  onQuickAddTask: (payload: {
    title: string;
    priority: Priority;
    category: TaskCategory;
    dueTime: string;
  }) => void;
  onToggleTask: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onToggleReminder: (id: string) => void;
  onOpenNewEvent: () => void;
  onNavigate: (view: WorkspaceView) => void;
}

export function DashboardView({
  user,
  tasks,
  reminders,
  events,
  focusSessions,
  weeklyReport,
  onQuickAddTask,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onToggleReminder,
  onOpenNewEvent,
  onNavigate,
}: DashboardViewProps) {
  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState<Priority>('medium');
  const [quickCategory, setQuickCategory] = useState<TaskCategory>('Work');
  const [quickTime, setQuickTime] = useState('17:00');

  const today = formatLocalDate();
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user.name.trim().split(/\s+/)[0] || 'there';

  const todayTasks = tasks.filter((t) => t.dueDate === today);
  const completedToday = todayTasks.filter((t) => t.completed).length;
  const remainingToday = todayTasks.length - completedToday;
  const todayProgressPct =
    todayTasks.length > 0 ? Math.round((completedToday / todayTasks.length) * 100) : 0;

  const allPendingCount = tasks.filter((t) => !t.completed).length;
  const todayFocusSessions = focusSessions.filter((f) => f.date === today);
  const todayFocusMins = todayFocusSessions.reduce((sum, f) => sum + f.durationMinutes, 0);

  const todaySchedule = getCalendarItemsForDate(today, events, tasks, []).filter(
    (item) => item.kind === 'event' || Boolean(item.time)
  );

  const upcomingReminders = reminders
    .filter((r) => !r.completed && r.date >= today)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .slice(0, 4);

  const upcomingEvents = events
    .filter((e) => e.date >= today)
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`))
    .slice(0, 4);

  const handleQuickSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    onQuickAddTask({
      title: quickTitle.trim(),
      priority: quickPriority,
      category: quickCategory,
      dueTime: quickTime,
    });
    setQuickTitle('');
  };

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {greeting}, {firstName}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {now.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}{' '}
            <span aria-hidden="true">·</span>{' '}
            {remainingToday === 0
              ? 'All tasks for today are complete'
              : `${remainingToday} ${remainingToday === 1 ? 'task' : 'tasks'} remaining today`}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] hover:border-indigo-400 dark:hover:border-indigo-500 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            Plan with AI
          </button>
          <button
            type="button"
            onClick={() => onNavigate('focus')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] hover:border-slate-300 dark:hover:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
          >
            <Timer className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            Start Focus
          </button>
        </div>
      </div>

      {/* 4-Column Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Daily Progress</p>
          <div className="mt-2 flex items-baseline justify-between">
            <p className="font-mono tabular-nums text-2xl font-semibold text-slate-900 dark:text-white">
              {completedToday}/{todayTasks.length}
            </p>
            <span className="font-mono tabular-nums text-xs font-medium text-indigo-600 dark:text-indigo-400">
              {todayProgressPct}%
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${todayProgressPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pending Tasks</p>
          <p className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-900 dark:text-white">
            {allPendingCount}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {weeklyReport.missedDeadlines > 0 ? (
              <span className="text-amber-600 dark:text-amber-400 font-medium">
                {weeklyReport.missedDeadlines} overdue
              </span>
            ) : (
              'No missed deadlines'
            )}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Productivity Score
          </p>
          <p className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-900 dark:text-white">
            {weeklyReport.productivityScore}
            <span className="text-sm font-normal text-slate-400 dark:text-slate-500">/100</span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {weeklyReport.completionRate}% weekly completion
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Focus Today</p>
          <p className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-900 dark:text-white">
            {todayFocusMins}m
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {todayFocusSessions.length} completed{' '}
            {todayFocusSessions.length === 1 ? 'session' : 'sessions'}
          </p>
        </div>
      </div>

      {/* Quick Inline Task Creation */}
      <form
        onSubmit={handleQuickSubmit}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-3.5 flex flex-wrap items-center gap-2.5"
      >
        <label htmlFor="quick-task-input" className="sr-only">
          Quick add a task for today
        </label>
        <input
          id="quick-task-input"
          type="text"
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          placeholder="Quick add a task for today..."
          className="flex-1 min-w-[210px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1222] px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-[#0B1222] focus:border-indigo-500 transition-colors"
        />

        <select
          aria-label="Task priority"
          value={quickPriority}
          onChange={(e) => setQuickPriority(e.target.value as Priority)}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1222] px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="high">High priority</option>
          <option value="medium">Medium priority</option>
          <option value="low">Low priority</option>
        </select>

        <select
          aria-label="Task category"
          value={quickCategory}
          onChange={(e) => setQuickCategory(e.target.value as TaskCategory)}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1222] px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="Work">Work</option>
          <option value="Study">Study</option>
          <option value="Personal">Personal</option>
          <option value="Health">Health</option>
          <option value="Finance">Finance</option>
        </select>

        <input
          aria-label="Due time"
          type="time"
          value={quickTime}
          onChange={(e) => setQuickTime(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1222] px-2.5 py-2 text-xs font-mono text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
        />

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Task
        </button>
      </form>

      {/* Main 2-Column Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 items-start">
        {/* Left: Today's Tasks & Schedule */}
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Today&apos;s Tasks
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                View all tasks
              </button>
            </div>

            {todayTasks.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {todayTasks.map((task) => (
                  <div key={task.id} className="py-3.5 flex items-start gap-3 group">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={
                        task.completed
                          ? `Mark "${task.title}" incomplete`
                          : `Mark "${task.title}" completed`
                      }
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        task.completed
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500'
                      }`}
                    >
                      {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium ${
                          task.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                        <span
                          className={
                            task.priority === 'high'
                              ? 'text-rose-600 dark:text-rose-400 font-medium'
                              : task.priority === 'medium'
                              ? 'text-amber-600 dark:text-amber-400 font-medium'
                              : 'text-slate-500 dark:text-slate-400'
                          }
                        >
                          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} priority
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{task.category}</span>
                        {task.dueTime && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {formatTime12h(task.dueTime)}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        aria-label={`Edit "${task.title}"`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label={`Delete "${task.title}"`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No tasks scheduled for today yet. Use quick add above to plan your day.
              </p>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Today&apos;s Schedule
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Open calendar
              </button>
            </div>

            {todaySchedule.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {todaySchedule.map((item) => (
                  <div
                    key={`${item.kind}-${item.id}`}
                    className="py-3 flex items-baseline gap-4"
                  >
                    <span className="font-mono tabular-nums text-xs font-medium text-indigo-600 dark:text-indigo-400 w-16 shrink-0">
                      {item.time}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium ${
                          item.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.kind === 'event'
                          ? `Event${item.endTime ? ` until ${item.endTime}` : ''}`
                          : 'Task deadline'}
                        {item.category ? ` · ${item.category}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                Your timeline is open today.
              </p>
            )}
          </section>
        </div>

        {/* Right: Insight, Upcoming Reminders, Upcoming Events */}
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0D1528] p-6">
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-2">
              Productivity Insight
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {weeklyReport.insights[0]?.text ??
                'Keep building momentum with focused morning sessions.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
            >
              View full productivity report <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Upcoming Reminders
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('reminders')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Manage
              </button>
            </div>
            {upcomingReminders.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {upcomingReminders.map((r) => (
                  <div key={r.id} className="py-3 flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleReminder(r.id)}
                      aria-label={`Complete reminder "${r.title}"`}
                      className="mt-0.5 w-4 h-4 rounded border border-slate-300 dark:border-slate-600 hover:border-indigo-500 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {r.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                        {formatPrettyDate(r.date)} · {r.time}
                        {r.recurring !== 'none' ? ` · Repeats ${r.recurring}` : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-4 text-sm text-slate-500 dark:text-slate-400">
                No upcoming reminders scheduled.
              </p>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Upcoming Events
              </h2>
              <button
                type="button"
                onClick={onOpenNewEvent}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Add event
              </button>
            </div>
            {upcomingEvents.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {upcomingEvents.map((ev) => (
                  <div key={ev.id} className="py-3 flex items-baseline justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {ev.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                        {formatPrettyDate(ev.date)} · {ev.startTime}–{ev.endTime}
                      </p>
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">
                      {ev.category}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-4 text-sm text-slate-500 dark:text-slate-400">
                No upcoming events on your calendar.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
