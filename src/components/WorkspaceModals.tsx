import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Trash2, X } from 'lucide-react';
import type {
  CalendarEvent,
  CalendarTimelineItem,
  Priority,
  Recurrence,
  Reminder,
  Task,
  TaskCategory,
} from '../types/daymark';
import { formatLocalDate, parseLocalDate } from '../utils/dates';

const CATEGORIES: TaskCategory[] = ['Work', 'Study', 'Personal', 'Health', 'Finance'];

function ModalShell({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] shadow-2xl p-6">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const inputClasses =
  'w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1222] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-colors';

const labelClasses = 'block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5';

export function TaskModal({
  task,
  defaultDate,
  onClose,
  onSave,
}: {
  task: Task | null;
  defaultDate?: string;
  onClose: () => void;
  onSave: (data: Omit<Task, 'id' | 'completed' | 'completedAt'>, editId?: string) => void;
}) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'medium');
  const [category, setCategory] = useState<TaskCategory>(task?.category ?? 'Work');
  const [dueDate, setDueDate] = useState(task?.dueDate ?? defaultDate ?? formatLocalDate());
  const [dueTime, setDueTime] = useState(task?.dueTime ?? '17:00');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a task title.');
      return;
    }
    onSave(
      {
        title: title.trim(),
        description: description.trim(),
        priority,
        category,
        dueDate,
        dueTime,
      },
      task?.id
    );
    onClose();
  };

  return (
    <ModalShell title={task ? 'Edit Task' : 'New Task'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="task-modal-title" className={labelClasses}>
            Task title
          </label>
          <input
            id="task-modal-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g. Finish architecture notes"
            className={inputClasses}
            autoFocus
            required
          />
          {error && <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{error}</p>}
        </div>

        <div>
          <label htmlFor="task-modal-desc" className={labelClasses}>
            Description
          </label>
          <textarea
            id="task-modal-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional context, checklist notes, or links..."
            className={inputClasses}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="task-modal-priority" className={labelClasses}>
              Priority
            </label>
            <select
              id="task-modal-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className={inputClasses}
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div>
            <label htmlFor="task-modal-category" className={labelClasses}>
              Category
            </label>
            <select
              id="task-modal-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
              className={inputClasses}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="task-modal-date" className={labelClasses}>
              Due date
            </label>
            <input
              id="task-modal-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={inputClasses}
              required
            />
          </div>
          <div>
            <label htmlFor="task-modal-time" className={labelClasses}>
              Due time
            </label>
            <input
              id="task-modal-time"
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className={inputClasses}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
          >
            {task ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function ReminderModal({
  reminder,
  onClose,
  onSave,
}: {
  reminder: Reminder | null;
  onClose: () => void;
  onSave: (data: Omit<Reminder, 'id' | 'completed' | 'notified'>, editId?: string) => void;
}) {
  const [title, setTitle] = useState(reminder?.title ?? '');
  const [description, setDescription] = useState(reminder?.description ?? '');
  const [date, setDate] = useState(reminder?.date ?? formatLocalDate());
  const [time, setTime] = useState(reminder?.time ?? '10:00');
  const [recurring, setRecurring] = useState<Recurrence>(reminder?.recurring ?? 'none');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave(
      {
        title: title.trim(),
        description: description.trim(),
        date,
        time,
        recurring,
      },
      reminder?.id
    );
    onClose();
  };

  return (
    <ModalShell title={reminder ? 'Edit Reminder' : 'New Reminder'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="rem-modal-title" className={labelClasses}>
            Reminder title
          </label>
          <input
            id="rem-modal-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Call advisor or review sprint notes"
            className={inputClasses}
            autoFocus
            required
          />
        </div>

        <div>
          <label htmlFor="rem-modal-desc" className={labelClasses}>
            Notes
          </label>
          <textarea
            id="rem-modal-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional details or links..."
            className={inputClasses}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="rem-modal-date" className={labelClasses}>
              Date
            </label>
            <input
              id="rem-modal-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClasses}
              required
            />
          </div>
          <div>
            <label htmlFor="rem-modal-time" className={labelClasses}>
              Time
            </label>
            <input
              id="rem-modal-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className={inputClasses}
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="rem-modal-rec" className={labelClasses}>
            Repeat
          </label>
          <select
            id="rem-modal-rec"
            value={recurring}
            onChange={(e) => setRecurring(e.target.value as Recurrence)}
            className={inputClasses}
          >
            <option value="none">Does not repeat</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
          >
            {reminder ? 'Save Reminder' : 'Set Reminder'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function EventModal({
  event,
  defaultDate,
  onClose,
  onSave,
}: {
  event: CalendarEvent | null;
  defaultDate?: string;
  onClose: () => void;
  onSave: (data: Omit<CalendarEvent, 'id'>, editId?: string) => void;
}) {
  const [title, setTitle] = useState(event?.title ?? '');
  const [description, setDescription] = useState(event?.description ?? '');
  const [date, setDate] = useState(event?.date ?? defaultDate ?? formatLocalDate());
  const [startTime, setStartTime] = useState(event?.startTime ?? '10:00');
  const [endTime, setEndTime] = useState(event?.endTime ?? '11:00');
  const [category, setCategory] = useState<TaskCategory>(event?.category ?? 'Work');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave(
      {
        title: title.trim(),
        description: description.trim(),
        date,
        startTime,
        endTime,
        category,
      },
      event?.id
    );
    onClose();
  };

  return (
    <ModalShell title={event ? 'Edit Event' : 'New Calendar Event'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="ev-modal-title" className={labelClasses}>
            Event title
          </label>
          <input
            id="ev-modal-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Architecture Review"
            className={inputClasses}
            autoFocus
            required
          />
        </div>

        <div>
          <label htmlFor="ev-modal-desc" className={labelClasses}>
            Notes
          </label>
          <textarea
            id="ev-modal-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Agenda, room, or meeting notes..."
            className={inputClasses}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="ev-modal-date" className={labelClasses}>
              Date
            </label>
            <input
              id="ev-modal-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClasses}
              required
            />
          </div>
          <div>
            <label htmlFor="ev-modal-cat" className={labelClasses}>
              Category
            </label>
            <select
              id="ev-modal-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
              className={inputClasses}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="ev-modal-start" className={labelClasses}>
              Start time
            </label>
            <input
              id="ev-modal-start"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className={inputClasses}
              required
            />
          </div>
          <div>
            <label htmlFor="ev-modal-end" className={labelClasses}>
              End time
            </label>
            <input
              id="ev-modal-end"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className={inputClasses}
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
          >
            {event ? 'Save Event' : 'Add Event'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export function DayInspectorModal({
  dateStr,
  items,
  onClose,
  onOpenDayView,
  onAddEvent,
  onDeleteEvent,
}: {
  dateStr: string;
  items: CalendarTimelineItem[];
  onClose: () => void;
  onOpenDayView: () => void;
  onAddEvent: () => void;
  onDeleteEvent: (id: string) => void;
}) {
  const heading = parseLocalDate(dateStr).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <ModalShell
      title={heading}
      subtitle={`${items.length} scheduled ${items.length === 1 ? 'item' : 'items'}`}
      onClose={onClose}
    >
      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 mb-5">
        {items.length > 0 ? (
          items.map((item) => (
            <div key={`${item.kind}-${item.id}`} className="py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                  {item.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                  <span className="font-mono tabular-nums">{item.time}</span>
                  {item.endTime && (
                    <>
                      <span>–</span>
                      <span className="font-mono tabular-nums">{item.endTime}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      item.kind === 'event'
                        ? 'text-indigo-600 dark:text-indigo-400 font-medium'
                        : item.kind === 'task'
                        ? 'text-amber-600 dark:text-amber-400 font-medium'
                        : 'text-emerald-600 dark:text-emerald-400 font-medium'
                    }
                  >
                    {item.kind === 'event'
                      ? 'Event'
                      : item.kind === 'task'
                      ? 'Task deadline'
                      : 'Reminder'}
                  </span>
                </p>
              </div>
              {item.kind === 'event' && (
                <button
                  type="button"
                  onClick={() => onDeleteEvent(item.id)}
                  aria-label={`Delete event "${item.title}"`}
                  className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))
        ) : (
          <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No events, deadlines, or reminders on this date.
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onOpenDayView}
          className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          Open Day Timeline
        </button>
        <button
          type="button"
          onClick={onAddEvent}
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors"
        >
          Add Event
        </button>
      </div>
    </ModalShell>
  );
}
