export type Priority = 'high' | 'medium' | 'low';

export type TaskCategory = 'Work' | 'Study' | 'Personal' | 'Health' | 'Finance';

export type Recurrence = 'none' | 'daily' | 'weekly' | 'monthly';

export type AnalyticsRange = 'daily' | 'weekly' | 'monthly';

export type CalendarViewMode = 'month' | 'week' | 'day';

export type WorkspaceView =
  | 'dashboard'
  | 'tasks'
  | 'reminders'
  | 'calendar'
  | 'analytics'
  | 'assistant'
  | 'focus'
  | 'settings';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  category: TaskCategory;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:MM or ''
  completed: boolean;
  completedAt: string | null;
}

export interface Reminder {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  recurring: Recurrence;
  completed: boolean;
  notified: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  category: TaskCategory;
}

export interface FocusSession {
  id: string;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  taskId: string;
  taskTitle: string;
  mode: 'focus';
}

export interface ProposedTask {
  title: string;
  description: string;
  category: TaskCategory;
  priority: Priority;
  dueDate: string;
  dueTime: string;
}

export interface ProposedEvent {
  title: string;
  description: string;
  category: TaskCategory;
  date: string;
  startTime: string;
  endTime: string;
}

export interface ProposedReminder {
  title: string;
  description: string;
  date: string;
  time: string;
  recurring: Recurrence;
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  proposedTasks?: ProposedTask[];
  proposedEvents?: ProposedEvent[];
  proposedReminders?: ProposedReminder[];
  applied?: boolean;
  isError?: boolean;
}

export interface UserProfile {
  name: string;
  role: string;
  email: string;
  dailyGoal: number;
  workStart: string;
  workEnd: string;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  browserNotifications: boolean;
  soundChimes: boolean;
  weekStartsOn: 'monday' | 'sunday';
  defaultCalendarView: CalendarViewMode;
}

export interface WorkspaceState {
  activeScreen: 'landing' | 'app';
  activeView: WorkspaceView;
  user: UserProfile;
  settings: UserSettings;
  tasks: Task[];
  reminders: Reminder[];
  events: CalendarEvent[];
  focusSessions: FocusSession[];
  aiMessages: AiMessage[];
}

export interface ProductivityInsight {
  id: string;
  tone: 'positive' | 'neutral' | 'warning';
  text: string;
}

export interface DayMetric {
  date: string;
  label: string;
  fullDay: string;
  totalTasks: number;
  completedTasks: number;
  focusMinutes: number;
}

export interface ProductivityReport {
  range: AnalyticsRange;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  completionRate: number;
  missedDeadlines: number;
  totalFocusMinutes: number;
  productivityScore: number;
  mostProductiveDay: DayMetric | null;
  daySeries: DayMetric[];
  categoryBreakdown: Array<{
    category: TaskCategory;
    count: number;
    completedCount: number;
    percentage: number;
  }>;
  insights: ProductivityInsight[];
}

export interface CalendarTimelineItem {
  id: string;
  kind: 'event' | 'task' | 'reminder';
  title: string;
  description: string;
  date: string;
  time: string;
  endTime?: string;
  category?: TaskCategory;
  priority?: Priority;
  completed?: boolean;
}
