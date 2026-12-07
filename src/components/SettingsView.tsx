import { useState, type FormEvent } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import type { CalendarViewMode, UserProfile, UserSettings } from '../types/daymark';

interface SettingsViewProps {
  user: UserProfile;
  settings: UserSettings;
  onSaveProfile: (profile: UserProfile) => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onRequestBrowserNotifications: () => void;
  onExportData: () => void;
  onResetWorkspace: () => void;
}

const inputClasses =
  'w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1222] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-colors';

const labelClasses = 'block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5';

export function SettingsView({
  user,
  settings,
  onSaveProfile,
  onUpdateSettings,
  onRequestBrowserNotifications,
  onExportData,
  onResetWorkspace,
}: SettingsViewProps) {
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [email, setEmail] = useState(user.email);
  const [dailyGoal, setDailyGoal] = useState(user.dailyGoal);
  const [workStart, setWorkStart] = useState(user.workStart);
  const [workEnd, setWorkEnd] = useState(user.workEnd);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSaveProfile({
      name: name.trim(),
      role: role.trim(),
      email: email.trim(),
      dailyGoal: Math.max(1, Math.min(25, Number(dailyGoal) || 5)),
      workStart,
      workEnd,
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Personal Profile */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-6">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
          Personal Profile
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
          Used for dashboard greetings, daily goals, and AI schedule planning hours.
        </p>

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="settings-name" className={labelClasses}>
                Full name
              </label>
              <input
                id="settings-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClasses}
                required
              />
            </div>
            <div>
              <label htmlFor="settings-role" className={labelClasses}>
                Role or focus area
              </label>
              <input
                id="settings-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className={inputClasses}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label htmlFor="settings-email" className={labelClasses}>
                Email address
              </label>
              <input
                id="settings-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClasses}
              />
            </div>
            <div>
              <label htmlFor="settings-goal" className={labelClasses}>
                Daily task goal
              </label>
              <input
                id="settings-goal"
                type="number"
                min={1}
                max={25}
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Number(e.target.value))}
                className={inputClasses}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="settings-work-start" className={labelClasses}>
                  Start
                </label>
                <input
                  id="settings-work-start"
                  type="time"
                  value={workStart}
                  onChange={(e) => setWorkStart(e.target.value)}
                  className={inputClasses}
                />
              </div>
              <div>
                <label htmlFor="settings-work-end" className={labelClasses}>
                  End
                </label>
                <input
                  id="settings-work-end"
                  type="time"
                  value={workEnd}
                  onChange={(e) => setWorkEnd(e.target.value)}
                  className={inputClasses}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors"
            >
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Appearance & Notification Preferences */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-6 divide-y divide-slate-100 dark:divide-slate-800">
        <div className="pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Appearance
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Choose between soft-white light mode and deep-navy dark mode.
            </p>
          </div>
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800 self-start">
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                settings.theme === 'light'
                  ? 'bg-white dark:bg-[#1C2845] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Light
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                settings.theme === 'dark'
                  ? 'bg-white dark:bg-[#1C2845] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Dark (Deep Navy)
            </button>
          </div>
        </div>

        <div className="py-5 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-medium text-slate-900 dark:text-white">
              Browser Reminder Notifications
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Receive desktop alerts when scheduled reminders become due.
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestBrowserNotifications}
            className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {settings.browserNotifications ? 'Enabled' : 'Enable Alerts'}
          </button>
        </div>

        <div className="py-5 flex items-center justify-between gap-4">
          <div>
            <label
              htmlFor="settings-chime"
              className="text-sm font-medium text-slate-900 dark:text-white cursor-pointer"
            >
              Focus Timer Completion Chime
            </label>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Play a soft acoustic chime when a Pomodoro session or break ends.
            </p>
          </div>
          <input
            id="settings-chime"
            type="checkbox"
            checked={settings.soundChimes}
            onChange={(e) => onUpdateSettings({ soundChimes: e.target.checked })}
            className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
          />
        </div>

        <div className="pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-week-start" className={labelClasses}>
              Calendar week starts on
            </label>
            <select
              id="settings-week-start"
              value={settings.weekStartsOn}
              onChange={(e) =>
                onUpdateSettings({
                  weekStartsOn: e.target.value as 'monday' | 'sunday',
                })
              }
              className={inputClasses}
            >
              <option value="monday">Monday</option>
              <option value="sunday">Sunday</option>
            </select>
          </div>
          <div>
            <label htmlFor="settings-cal-view" className={labelClasses}>
              Default calendar view
            </label>
            <select
              id="settings-cal-view"
              value={settings.defaultCalendarView}
              onChange={(e) =>
                onUpdateSettings({
                  defaultCalendarView: e.target.value as CalendarViewMode,
                })
              }
              className={inputClasses}
            >
              <option value="month">Month</option>
              <option value="week">Week</option>
              <option value="day">Day</option>
            </select>
          </div>
        </div>
      </section>

      {/* Account & Data Management */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-6">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Workspace Data &amp; Account
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
          Export a local JSON backup of all tasks, events, reminders, and focus history, or reset
          to the starter sample data.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportData}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export Workspace JSON
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-rose-200 dark:border-rose-500/30 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Sample Data
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetWorkspace();
                  setConfirmReset(false);
                }}
                className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium transition-colors"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
