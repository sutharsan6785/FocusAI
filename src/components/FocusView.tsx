import { useEffect, useState } from 'react';
import { Check, Pause, Play, RotateCcw } from 'lucide-react';
import type { FocusSession, Task } from '../types/daymark';
import { formatLocalDate } from '../utils/dates';

type FocusMode = 'focus' | 'short' | 'long';

const DURATIONS: Record<FocusMode, number> = {
  focus: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

interface FocusViewProps {
  tasks: Task[];
  focusSessions: FocusSession[];
  soundEnabled: boolean;
  onLogFocusSession: (payload: {
    durationMinutes: number;
    taskId: string;
    taskTitle: string;
  }) => void;
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.65);
  } catch {
    // Audio playback unavailable
  }
}

export function FocusView({
  tasks,
  focusSessions,
  soundEnabled,
  onLogFocusSession,
}: FocusViewProps) {
  const [mode, setMode] = useState<FocusMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(DURATIONS.focus);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState('');

  const today = formatLocalDate();
  const pendingTasks = tasks.filter((t) => !t.completed);
  const todaySessions = focusSessions.filter((f) => f.date === today);
  const todayMinutes = todaySessions.reduce((sum, f) => sum + f.durationMinutes, 0);

  const completeSession = () => {
    setIsRunning(false);
    if (soundEnabled) playGentleChime();
    if (mode === 'focus') {
      const linked = tasks.find((t) => t.id === selectedTaskId);
      onLogFocusSession({
        durationMinutes: 25,
        taskId: linked?.id ?? '',
        taskTitle: linked?.title ?? 'Focused deep work session',
      });
    }
    setSecondsLeft(DURATIONS[mode]);
  };

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  useEffect(() => {
    if (secondsLeft === 0 && isRunning) {
      completeSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, isRunning]);

  const handleModeChange = (nextMode: FocusMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft(DURATIONS[nextMode]);
  };

  const totalSec = DURATIONS[mode];
  const progressPct = ((totalSec - secondsLeft) / totalSec) * 100;
  const radius = 108;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPct / 100) * circumference;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-8 md:p-10 text-center">
        {/* Session Mode Switcher */}
        <div
          role="tablist"
          aria-label="Focus timer mode"
          className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-[#0B1222] border border-slate-200 dark:border-slate-800"
        >
          {(
            [
              { key: 'focus', label: 'Focus (25m)' },
              { key: 'short', label: 'Short Break (5m)' },
              { key: 'long', label: 'Long Break (15m)' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={mode === item.key}
              onClick={() => handleModeChange(item.key)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                mode === item.key
                  ? 'bg-white dark:bg-[#1C2845] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Task Linker */}
        <div className="max-w-sm mx-auto mt-5">
          <label htmlFor="focus-task-select" className="sr-only">
            Link focus session to a task
          </label>
          <select
            id="focus-task-select"
            value={selectedTaskId}
            onChange={(e) => setSelectedTaskId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1222] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="">Link to a pending task (optional)...</option>
            {pendingTasks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>

        {/* Circular Timer Ring */}
        <div className="relative w-64 h-64 mx-auto my-8 flex items-center justify-center">
          <svg
            width="256"
            height="256"
            viewBox="0 0 256 256"
            className="-rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="128"
              cy="128"
              r={radius}
              fill="none"
              strokeWidth="8"
              className="stroke-slate-100 dark:stroke-slate-800"
            />
            <circle
              cx="128"
              cy="128"
              r={radius}
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="stroke-indigo-600 dark:stroke-indigo-500 transition-[stroke-dashoffset] duration-300 ease-linear"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              data-testid="focus-timer-display"
              className="font-mono tabular-nums text-5xl font-semibold tracking-tight text-slate-900 dark:text-white"
            >
              {mins}:{secs}
            </span>
            <span className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              {mode === 'focus'
                ? 'Pomodoro focus'
                : mode === 'short'
                ? 'Short recovery break'
                : 'Long recovery break'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning ? 'Pause' : 'Start Session'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsRunning(false);
              setSecondsLeft(DURATIONS[mode]);
            }}
            aria-label="Reset timer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>

          {mode === 'focus' && (
            <button
              type="button"
              onClick={completeSession}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
            >
              <Check className="w-4 h-4" />
              Log Session
            </button>
          )}
        </div>

        {/* Daily Totals */}
        <div className="mt-9 pt-7 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-4 text-left">
          <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-[#0B1222] border border-slate-200/70 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Daily Focus Duration</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-slate-900 dark:text-white">
              {todayMinutes} min
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-[#0B1222] border border-slate-200/70 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">Completed Sessions Today</p>
            <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-slate-900 dark:text-white">
              {todaySessions.length}
            </p>
          </div>
        </div>
      </section>

      {/* Focus Log */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-6">
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white mb-3">
          Today&apos;s Focus Log
        </h3>
        {todaySessions.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {todaySessions
              .slice()
              .reverse()
              .map((session) => (
                <div
                  key={session.id}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <span className="text-slate-800 dark:text-slate-100 truncate">
                    {session.taskTitle}
                  </span>
                  <span className="font-mono tabular-nums text-xs text-indigo-600 dark:text-indigo-400 font-medium shrink-0">
                    {session.durationMinutes} min
                  </span>
                </div>
              ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No focus sessions logged today yet. Start a 25-minute block above.
          </p>
        )}
      </section>
    </div>
  );
}
