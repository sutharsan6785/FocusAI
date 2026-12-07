import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import type {
  CalendarEvent,
  CalendarViewMode,
  Reminder,
  Task,
} from '../types/daymark';
import {
  formatLocalDate,
  formatPrettyDate,
  getMonthGridDates,
  getWeekDates,
  parseLocalDate,
} from '../utils/dates';
import { getCalendarItemsForDate } from '../utils/productivity';

interface CalendarViewProps {
  events: CalendarEvent[];
  tasks: Task[];
  reminders: Reminder[];
  weekStartsOn: 'monday' | 'sunday';
  defaultView: CalendarViewMode;
  onOpenNewEvent: (dateStr: string) => void;
  onInspectDay: (dateStr: string) => void;
  onDeleteEvent: (id: string) => void;
  cursorDate: string;
  viewMode: CalendarViewMode;
  onChangeCursorDate: (dateStr: string) => void;
  onChangeViewMode: (mode: CalendarViewMode) => void;
}

export function CalendarView({
  events,
  tasks,
  reminders,
  weekStartsOn,
  onOpenNewEvent,
  onInspectDay,
  onDeleteEvent,
  cursorDate,
  viewMode,
  onChangeCursorDate,
  onChangeViewMode,
}: CalendarViewProps) {
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const today = formatLocalDate();
  const cursor = parseLocalDate(cursorDate);

  const shift = (dir: -1 | 1) => {
    const d = parseLocalDate(cursorDate);
    if (viewMode === 'month') d.setMonth(d.getMonth() + dir);
    else if (viewMode === 'week') d.setDate(d.getDate() + dir * 7);
    else d.setDate(d.getDate() + dir);
    onChangeCursorDate(formatLocalDate(d));
  };

  const title =
    viewMode === 'day'
      ? `${formatPrettyDate(cursorDate, today)} · ${cursor.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
        })}`
      : cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const weekdayHeaders =
    weekStartsOn === 'monday'
      ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const monthCells = getMonthGridDates(cursorDate, weekStartsOn);
  const weekDates = getWeekDates(cursorDate, weekStartsOn);
  const dayItems = getCalendarItemsForDate(cursorDate, events, tasks, reminders);
  const hours = Array.from({ length: 15 }, (_, i) => i + 7); // 07:00 - 21:00

  const itemColorClass = (kind: 'event' | 'task' | 'reminder') => {
    if (kind === 'event') {
      return 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-500/30';
    }
    if (kind === 'task') {
      return 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200/70 dark:border-amber-500/30';
    }
    return 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-500/30';
  };

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] overflow-hidden">
            <button
              type="button"
              onClick={() => shift(-1)}
              aria-label="Previous period"
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeCursorDate(today)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 border-x border-slate-200 dark:border-slate-800 transition-colors"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => shift(1)}
              aria-label="Next period"
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white ml-1">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div
            role="tablist"
            aria-label="Calendar view mode"
            className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-[#10182B] border border-slate-200 dark:border-slate-800"
          >
            {(
              [
                { key: 'month', label: 'Month' },
                { key: 'week', label: 'Week' },
                { key: 'day', label: 'Day' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={viewMode === tab.key}
                onClick={() => onChangeViewMode(tab.key)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  viewMode === tab.key
                    ? 'bg-white dark:bg-[#1C2845] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onOpenNewEvent(cursorDate)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            New Event
          </button>
        </div>
      </div>

      {/* Color-Coded Activity Legend */}
      <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-xs bg-indigo-500" aria-hidden="true" />
          Events
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" aria-hidden="true" />
          Task Deadlines
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" aria-hidden="true" />
          Reminders
        </span>
      </div>

      {/* MONTH VIEW */}
      {viewMode === 'month' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] overflow-hidden">
          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0C1324]">
            {weekdayHeaders.map((day) => (
              <div
                key={day}
                className="py-2.5 text-center text-xs font-medium text-slate-500 dark:text-slate-400 border-r border-slate-200/70 dark:border-slate-800/80 last:border-r-0"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {monthCells.map((cell) => {
              const items = getCalendarItemsForDate(cell.dateStr, events, tasks, reminders);
              const isToday = cell.dateStr === today;
              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => onInspectDay(cell.dateStr)}
                  onMouseEnter={() => setHoveredDate(cell.dateStr)}
                  onMouseLeave={() => setHoveredDate(null)}
                  aria-label={`${cell.dateStr}, ${items.length} scheduled items`}
                  className={`min-h-[104px] p-2 text-left border-r border-b border-slate-200/70 dark:border-slate-800/80 last:border-r-0 flex flex-col gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 ${
                    !cell.isCurrentMonth
                      ? 'bg-slate-50/50 dark:bg-[#0B1120]/70 opacity-60'
                      : hoveredDate === cell.dateStr
                      ? 'bg-slate-50 dark:bg-slate-800/35'
                      : 'bg-white dark:bg-[#10182B]'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono tabular-nums ${
                      isToday
                        ? 'bg-indigo-600 text-white font-semibold'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {cell.dayNum}
                  </span>

                  <div className="w-full space-y-1">
                    {items.slice(0, 3).map((item) => (
                      <div
                        key={`${item.kind}-${item.id}`}
                        className={`px-1.5 py-0.5 rounded border text-[11px] font-medium truncate ${itemColorClass(
                          item.kind
                        )}`}
                      >
                        <span className="font-mono opacity-80 mr-1">{item.time}</span>
                        {item.title}
                      </div>
                    ))}
                    {items.length > 3 && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-1">
                        +{items.length - 3} more
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* WEEK VIEW */}
      {viewMode === 'week' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDates.map((dateStr) => {
            const dObj = parseLocalDate(dateStr);
            const items = getCalendarItemsForDate(dateStr, events, tasks, reminders);
            const isToday = dateStr === today;
            return (
              <div
                key={dateStr}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] min-h-[280px] flex flex-col overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => onInspectDay(dateStr)}
                  className={`p-3 border-b border-slate-200 dark:border-slate-800 text-center transition-colors ${
                    isToday
                      ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                      : 'bg-slate-50/70 dark:bg-[#0C1324] hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {dObj.toLocaleDateString('en-US', { weekday: 'short' })}
                  </p>
                  <p className="font-mono tabular-nums text-lg font-semibold mt-0.5">
                    {dObj.getDate()}
                  </p>
                </button>
                <div className="p-2.5 space-y-2 flex-1">
                  {items.length > 0 ? (
                    items.map((item) => (
                      <button
                        key={`${item.kind}-${item.id}`}
                        type="button"
                        onClick={() => onInspectDay(dateStr)}
                        className={`w-full text-left p-2 rounded-md border text-xs transition-opacity hover:opacity-90 ${itemColorClass(
                          item.kind
                        )}`}
                      >
                        <p className="font-mono text-[10.5px] opacity-80">{item.time}</p>
                        <p className="font-medium leading-snug mt-0.5">{item.title}</p>
                      </button>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 dark:text-slate-500 text-center pt-8">
                      Open day
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DAY TIMELINE VIEW */}
      {viewMode === 'day' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
          {hours.map((h) => {
            const hh = String(h).padStart(2, '0');
            const hourItems = dayItems.filter((it) => it.time.startsWith(`${hh}:`));
            return (
              <div
                key={h}
                className="grid grid-cols-[76px_1fr] min-h-[54px] px-4 py-2.5 items-start gap-3"
              >
                <span className="font-mono tabular-nums text-xs text-slate-400 dark:text-slate-500 pt-1">
                  {hh}:00
                </span>
                <div className="space-y-1.5">
                  {hourItems.map((item) => (
                    <div
                      key={`${item.kind}-${item.id}`}
                      className={`px-3 py-2 rounded-lg border flex items-center justify-between gap-3 ${itemColorClass(
                        item.kind
                      )}`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{item.title}</p>
                        <p className="text-[11px] opacity-80 mt-0.5">
                          <span className="font-mono tabular-nums">
                            {item.time}
                            {item.endTime ? `–${item.endTime}` : ''}
                          </span>{' '}
                          ·{' '}
                          {item.kind === 'event'
                            ? 'Event'
                            : item.kind === 'task'
                            ? 'Task deadline'
                            : 'Reminder'}
                        </p>
                      </div>
                      {item.kind === 'event' && (
                        <button
                          type="button"
                          onClick={() => onDeleteEvent(item.id)}
                          aria-label={`Delete event "${item.title}"`}
                          className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
