import { useState } from 'react';
import { BellRing, Check, Pencil, Plus, Repeat, RotateCcw, Trash2 } from 'lucide-react';
import type { Reminder } from '../types/daymark';
import { formatLocalDate, formatPrettyDate, formatTime12h } from '../utils/dates';
import { isReminderMissed } from '../utils/productivity';

interface RemindersViewProps {
  reminders: Reminder[];
  browserNotificationsEnabled: boolean;
  onRequestNotifications: () => void;
  onOpenNewReminder: () => void;
  onEditReminder: (reminder: Reminder) => void;
  onToggleReminder: (id: string) => void;
  onRescheduleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
}

export function RemindersView({
  reminders,
  browserNotificationsEnabled,
  onRequestNotifications,
  onOpenNewReminder,
  onEditReminder,
  onToggleReminder,
  onRescheduleReminder,
  onDeleteReminder,
}: RemindersViewProps) {
  const [tab, setTab] = useState<'upcoming' | 'missed' | 'completed'>('upcoming');
  const today = formatLocalDate();
  const nowTime = new Date().toTimeString().slice(0, 5);

  const missed = reminders
    .filter((r) => isReminderMissed(r, today, nowTime))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  const upcoming = reminders
    .filter((r) => !r.completed && !isReminderMissed(r, today, nowTime))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  const completed = reminders
    .filter((r) => r.completed)
    .sort((a, b) => b.date.localeCompare(a.date));

  const visibleList = tab === 'upcoming' ? upcoming : tab === 'missed' ? missed : completed;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Reminder views"
          className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 self-start"
        >
          {(
            [
              { key: 'upcoming', label: `Upcoming (${upcoming.length})` },
              { key: 'missed', label: `Missed (${missed.length})` },
              { key: 'completed', label: `Completed (${completed.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={tab === item.key}
              onClick={() => setTab(item.key)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                tab === item.key
                  ? 'bg-white dark:bg-[#1C2845] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onRequestNotifications}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] hover:border-slate-300 dark:hover:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
          >
            <BellRing className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            {browserNotificationsEnabled ? 'Desktop Alerts Active' : 'Enable Browser Alerts'}
          </button>
          <button
            type="button"
            onClick={onOpenNewReminder}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            New Reminder
          </button>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] overflow-hidden">
        {visibleList.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {visibleList.map((r) => {
              const missedFlag = isReminderMissed(r, today, nowTime);
              return (
                <div
                  key={r.id}
                  className="p-5 flex items-start gap-3.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onToggleReminder(r.id)}
                    aria-label={
                      r.completed
                        ? `Reopen reminder "${r.title}"`
                        : `Complete reminder "${r.title}"`
                    }
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      r.completed
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500 bg-white dark:bg-[#0B1222]'
                    }`}
                  >
                    {r.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium ${
                        r.completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {r.title}
                    </p>
                    {r.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {r.description}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span
                        className={`font-mono tabular-nums ${
                          missedFlag ? 'text-rose-600 dark:text-rose-400 font-medium' : ''
                        }`}
                      >
                        {formatPrettyDate(r.date, today)} at {formatTime12h(r.time)}
                        {missedFlag ? ' · Missed' : ''}
                      </span>
                      {r.recurring !== 'none' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-medium">
                            <Repeat className="w-3 h-3" />
                            Repeats {r.recurring}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {missedFlag && (
                      <button
                        type="button"
                        onClick={() => onRescheduleReminder(r.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Tomorrow
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onEditReminder(r)}
                      aria-label={`Edit reminder "${r.title}"`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteReminder(r.id)}
                      aria-label={`Delete reminder "${r.title}"`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 px-6 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {tab === 'upcoming'
                ? 'You have no upcoming reminders.'
                : tab === 'missed'
                ? 'No missed reminders—everything is on schedule.'
                : 'No completed reminders yet.'}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
