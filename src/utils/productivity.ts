import type {
  AnalyticsRange,
  CalendarEvent,
  CalendarTimelineItem,
  DayMetric,
  FocusSession,
  ProductivityInsight,
  ProductivityReport,
  Reminder,
  Task,
  TaskCategory,
  WorkspaceState,
} from '../types/daymark';
import { formatLocalDate, offsetDate, parseLocalDate } from './dates';

export interface TaskFilterOptions {
  search: string;
  status: 'all' | 'pending' | 'completed';
  category: 'all' | TaskCategory;
  priority: 'all' | 'high' | 'medium' | 'low';
  scope: 'all' | 'daily' | 'weekly';
}

export function filterTasks(
  tasks: Task[],
  filters: TaskFilterOptions,
  todayStr: string = formatLocalDate()
): Task[] {
  const todayObj = parseLocalDate(todayStr);
  const weekEndStr = offsetDate(6, todayObj);
  const q = filters.search.trim().toLowerCase();

  return tasks.filter((t) => {
    if (q && !`${t.title} ${t.description} ${t.category}`.toLowerCase().includes(q)) {
      return false;
    }
    if (filters.status === 'pending' && t.completed) return false;
    if (filters.status === 'completed' && !t.completed) return false;
    if (filters.category !== 'all' && t.category !== filters.category) return false;
    if (filters.priority !== 'all' && t.priority !== filters.priority) return false;
    if (filters.scope === 'daily' && t.dueDate !== todayStr) return false;
    if (filters.scope === 'weekly' && (t.dueDate < todayStr || t.dueDate > weekEndStr)) {
      return false;
    }
    return true;
  });
}

export function isReminderMissed(
  reminder: Reminder,
  todayStr: string = formatLocalDate(),
  nowTime24: string = new Date().toTimeString().slice(0, 5)
): boolean {
  if (reminder.completed) return false;
  if (reminder.date < todayStr) return true;
  if (reminder.date === todayStr && reminder.time < nowTime24) return true;
  return false;
}

export function getCalendarItemsForDate(
  dateStr: string,
  events: CalendarEvent[],
  tasks: Task[],
  reminders: Reminder[]
): CalendarTimelineItem[] {
  const evItems: CalendarTimelineItem[] = events
    .filter((e) => e.date === dateStr)
    .map((e) => ({
      id: e.id,
      kind: 'event',
      title: e.title,
      description: e.description,
      date: e.date,
      time: e.startTime,
      endTime: e.endTime,
      category: e.category,
    }));

  const taskItems: CalendarTimelineItem[] = tasks
    .filter((t) => t.dueDate === dateStr)
    .map((t) => ({
      id: t.id,
      kind: 'task',
      title: t.title,
      description: t.description,
      date: t.dueDate,
      time: t.dueTime || '09:00',
      category: t.category,
      priority: t.priority,
      completed: t.completed,
    }));

  const remItems: CalendarTimelineItem[] = reminders
    .filter((r) => r.date === dateStr)
    .map((r) => ({
      id: r.id,
      kind: 'reminder',
      title: r.title,
      description: r.description,
      date: r.date,
      time: r.time,
      completed: r.completed,
    }));

  return [...evItems, ...taskItems, ...remItems].sort((a, b) =>
    a.time.localeCompare(b.time)
  );
}

export function computeProductivityReport(
  tasks: Task[],
  events: CalendarEvent[],
  focusSessions: FocusSession[],
  range: AnalyticsRange,
  todayStr: string = formatLocalDate()
): ProductivityReport {
  const todayObj = parseLocalDate(todayStr);
  const daysCount = range === 'daily' ? 1 : range === 'weekly' ? 7 : 30;
  const startDateStr = offsetDate(-(daysCount - 1), todayObj);

  const scopedTasks = tasks.filter((t) => t.dueDate >= startDateStr && t.dueDate <= todayStr);
  const totalTasks = scopedTasks.length;
  const completedTasks = scopedTasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const missedDeadlines = tasks.filter((t) => !t.completed && t.dueDate < todayStr).length;

  const scopedFocus = focusSessions.filter((f) => f.date >= startDateStr && f.date <= todayStr);
  const totalFocusMinutes = scopedFocus.reduce((sum, f) => sum + f.durationMinutes, 0);

  // Build 7-day daily series ending today (used for visual trend charts & peak day)
  const daySeries: DayMetric[] = [];
  for (let i = 6; i >= 0; i--) {
    const dStr = offsetDate(-i, todayObj);
    const dObj = parseLocalDate(dStr);
    const dayTasks = tasks.filter((t) => t.dueDate === dStr);
    const dayCompleted = dayTasks.filter((t) => t.completed).length;
    const dayFocus = focusSessions
      .filter((f) => f.date === dStr)
      .reduce((sum, f) => sum + f.durationMinutes, 0);

    daySeries.push({
      date: dStr,
      label: dObj.toLocaleDateString('en-US', { weekday: 'short' }),
      fullDay: dObj.toLocaleDateString('en-US', { weekday: 'long' }),
      totalTasks: dayTasks.length,
      completedTasks: dayCompleted,
      focusMinutes: dayFocus,
    });
  }

  let mostProductiveDay: DayMetric | null = null;
  let bestWeight = 0;
  for (const day of daySeries) {
    const weight = day.completedTasks * 20 + day.focusMinutes;
    if (weight > bestWeight) {
      bestWeight = weight;
      mostProductiveDay = day;
    }
  }

  // Category distribution
  const catMap = new Map<TaskCategory, { count: number; completedCount: number }>();
  for (const t of scopedTasks) {
    const existing = catMap.get(t.category) ?? { count: 0, completedCount: 0 };
    existing.count += 1;
    if (t.completed) existing.completedCount += 1;
    catMap.set(t.category, existing);
  }

  const categoryBreakdown = Array.from(catMap.entries())
    .map(([category, info]) => ({
      category,
      count: info.count,
      completedCount: info.completedCount,
      percentage: totalTasks > 0 ? Math.round((info.count / totalTasks) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  // Schedule density check for today
  const todayPending = tasks.filter((t) => t.dueDate === todayStr && !t.completed).length;
  const todayEvents = events.filter((e) => e.date === todayStr).length;
  const todayLoad = todayPending + todayEvents;

  // Dynamic human-readable insights
  const insights: ProductivityInsight[] = [];
  const periodLabel =
    range === 'daily' ? 'today' : range === 'weekly' ? 'this week' : 'this month';

  insights.push({
    id: 'completion',
    tone: completionRate >= 75 ? 'positive' : completionRate >= 45 ? 'neutral' : 'warning',
    text:
      totalTasks > 0
        ? `You completed ${completionRate}% of your planned tasks ${periodLabel} (${completedTasks} of ${totalTasks}).`
        : `No tasks were scheduled ${periodLabel}. Add key priorities to start tracking completion trends.`,
  });

  if (mostProductiveDay) {
    insights.push({
      id: 'peak-day',
      tone: 'positive',
      text: `Your most productive day was ${mostProductiveDay.fullDay} with ${mostProductiveDay.completedTasks} completed tasks and ${mostProductiveDay.focusMinutes} minutes of focus.`,
    });
  }

  if (missedDeadlines > 0) {
    insights.push({
      id: 'unfinished',
      tone: 'warning',
      text: `You have ${missedDeadlines} overdue ${missedDeadlines === 1 ? 'task' : 'tasks'} and ${pendingTasks} unfinished items. Consider prioritizing them tomorrow morning.`,
    });
  } else if (pendingTasks >= 4) {
    insights.push({
      id: 'pending',
      tone: 'neutral',
      text: `You have ${pendingTasks} unfinished tasks in this period. Consider batching smaller items into a single afternoon block.`,
    });
  }

  if (todayLoad >= 6) {
    insights.push({
      id: 'overload',
      tone: 'warning',
      text: `Your schedule is overloaded today (${todayLoad} active tasks and events). Try distributing lower-priority tasks across the week.`,
    });
  } else {
    insights.push({
      id: 'pacing',
      tone: 'positive',
      text: `Today's workload is manageable (${todayLoad} active items). Protect your morning hours for high-priority deep work.`,
    });
  }

  const focusTargetMinutes = daysCount * 50;
  const focusContribution = Math.min(30, Math.round((totalFocusMinutes / focusTargetMinutes) * 30));
  const penalty = Math.min(15, missedDeadlines * 5);
  const rawScore = Math.round(completionRate * 0.7) + focusContribution - penalty;
  const productivityScore = Math.max(0, Math.min(100, rawScore));

  return {
    range,
    totalTasks,
    completedTasks,
    pendingTasks,
    completionRate,
    missedDeadlines,
    totalFocusMinutes,
    productivityScore,
    mostProductiveDay,
    daySeries,
    categoryBreakdown,
    insights,
  };
}

export function buildAssistantContext(
  state: WorkspaceState,
  todayStr: string = formatLocalDate()
) {
  const todayObj = parseLocalDate(todayStr);
  const tomorrowStr = offsetDate(1, todayObj);
  const weekly = computeProductivityReport(
    state.tasks,
    state.events,
    state.focusSessions,
    'weekly',
    todayStr
  );

  return {
    today: todayStr,
    tomorrow: tomorrowStr,
    userName: state.user.name,
    workingHours: `${state.user.workStart}–${state.user.workEnd}`,
    pendingTasks: state.tasks
      .filter((t) => !t.completed)
      .slice(0, 15)
      .map((t) => ({
        title: t.title,
        priority: t.priority,
        category: t.category,
        dueDate: t.dueDate,
        dueTime: t.dueTime,
      })),
    upcomingEvents: state.events
      .filter((e) => e.date >= todayStr)
      .slice(0, 12)
      .map((e) => ({
        title: e.title,
        date: e.date,
        startTime: e.startTime,
        endTime: e.endTime,
        category: e.category,
      })),
    activeReminders: state.reminders
      .filter((r) => !r.completed)
      .slice(0, 10)
      .map((r) => ({
        title: r.title,
        date: r.date,
        time: r.time,
        recurring: r.recurring,
      })),
    weeklyAnalytics: {
      completionRate: weekly.completionRate,
      completedTasks: weekly.completedTasks,
      totalTasks: weekly.totalTasks,
      missedDeadlines: weekly.missedDeadlines,
      totalFocusMinutes: weekly.totalFocusMinutes,
      productivityScore: weekly.productivityScore,
      mostProductiveDay: weekly.mostProductiveDay?.fullDay ?? null,
    },
  };
}
