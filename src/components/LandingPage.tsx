import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  LayoutDashboard,
  Moon,
  Sparkles,
  Sun,
  Timer,
} from 'lucide-react';
import type { WorkspaceView } from '../types/daymark';

interface LandingPageProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onEnterWorkspace: (view?: WorkspaceView) => void;
}

const PREVIEW_TASKS_INIT = [
  {
    id: 'p1',
    title: 'Finalize Q4 design system spacing tokens',
    meta: '09:30 AM · Work',
    priority: 'High',
    done: true,
  },
  {
    id: 'p2',
    title: 'Study distributed systems chapter 4',
    meta: '02:00 PM · Study',
    priority: 'High',
    done: false,
  },
  {
    id: 'p3',
    title: 'Prepare weekly team check-in slides',
    meta: '04:30 PM · Work',
    priority: 'Medium',
    done: false,
  },
];

const FAQ_ITEMS = [
  {
    q: 'Can I start using Daymark immediately without setting up an account?',
    a: 'Yes. Select Get Started to open your personal workspace right away. All tasks, calendar events, recurring reminders, focus sessions, and preferences persist locally in your browser automatically.',
  },
  {
    q: 'How does the Personal Productivity Analyser work?',
    a: 'It evaluates your actual completed versus pending tasks, overdue deadlines, daily schedule density, and logged focus hours across daily, weekly, and monthly windows—surfacing peak days and workload balance insights.',
  },
  {
    q: 'What can the Personal AI Assistant help me organize?',
    a: 'Describe your plans in plain language—for example, "Tomorrow I need to study programming, complete my assignment, and attend a meeting." The assistant proposes a conflict-free schedule around your existing events and adds it to your tasks and calendar in one click.',
  },
  {
    q: 'Does Daymark support recurring reminders and dark mode?',
    a: 'Yes. You can configure daily, weekly, or monthly recurring reminders with missed-reminder recovery and optional browser alerts, and switch cleanly between soft-white light mode and deep-navy dark mode anytime.',
  },
];

function ResilientPhoto({
  src,
  alt,
  fallbackTitle,
  className = '',
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 dark:bg-[#131C31] text-slate-500 dark:text-slate-400 p-8 text-center ${className}`}
      >
        <LayoutDashboard className="w-8 h-8 mb-3 text-indigo-500/70" />
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover block ${className}`}
      loading="lazy"
    />
  );
}

export function LandingPage({
  theme,
  onToggleTheme,
  onEnterWorkspace,
}: LandingPageProps) {
  const [previewTasks, setPreviewTasks] = useState(PREVIEW_TASKS_INIT);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const togglePreviewTask = (id: string) => {
    setPreviewTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const completedPreviewCount = previewTasks.filter((t) => t.done).length;
  const previewPct = Math.round((completedPreviewCount / previewTasks.length) * 100);

  return (
    <div className="min-h-screen bg-[#FAFAFC] dark:bg-[#090E1A] text-[#111827] dark:text-[#F8FAFC] transition-colors duration-200">
      {/* 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#FAFAFC]/90 dark:bg-[#090E1A]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 font-display text-[17px] font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white inline-flex items-center justify-center shadow-xs">
              <Check className="w-4 h-4 stroke-[2.5]" />
            </span>
            Daymark
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a
              href="#features"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How it works
            </a>
            <a
              href="#benefits"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Benefits
            </a>
            <a
              href="#faq"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              FAQ
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onEnterWorkspace('dashboard')}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#090E1A]"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 md:pt-24 md:pb-24">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 mb-4">
              Personal productivity and daily planning
            </p>
            <h1 className="font-display text-[clamp(2.15rem,4.4vw,3.6rem)] font-bold tracking-[-0.02em] leading-[1.12] text-slate-900 dark:text-white text-balance">
              Take Control of Your Time. Build Your Best Day.
            </h1>
            <p className="mt-5 text-base md:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto text-pretty">
              Your personal space to organize tasks, manage your schedule, remember what matters,
              and understand how you spend your time.
            </p>
            <div className="mt-8 flex items-center justify-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => onEnterWorkspace('dashboard')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#features"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                Explore Features
              </a>
            </div>
          </div>

          {/* Interactive Product Preview */}
          <div className="mt-14 md:mt-16 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] shadow-[0_20px_50px_-16px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_60px_-16px_rgba(0,0,0,0.55)] overflow-hidden">
            {/* Window Topbar */}
            <div className="h-11 px-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0D1425] flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                Daymark Workspace · Today
              </span>
              <span className="text-xs font-mono tabular-nums text-indigo-600 dark:text-indigo-400 font-medium whitespace-nowrap">
                {previewPct}% complete
              </span>
            </div>

            {/* Interactive Split Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-[210px_1fr_280px]">
              {/* Left Sidebar Preview */}
              <div className="hidden lg:flex flex-col gap-1 p-4 border-r border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0C1222]">
                {[
                  { icon: LayoutDashboard, label: 'Dashboard', view: 'dashboard' as WorkspaceView, active: true },
                  { icon: CheckCircle2, label: 'Tasks', view: 'tasks' as WorkspaceView, active: false },
                  { icon: Bell, label: 'Reminders', view: 'reminders' as WorkspaceView, active: false },
                  { icon: Calendar, label: 'Calendar', view: 'calendar' as WorkspaceView, active: false },
                  { icon: BarChart3, label: 'Analyser', view: 'analytics' as WorkspaceView, active: false },
                  { icon: Sparkles, label: 'AI Assistant', view: 'assistant' as WorkspaceView, active: false },
                  { icon: Timer, label: 'Focus Timer', view: 'focus' as WorkspaceView, active: false },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => onEnterWorkspace(item.view)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-[13px] font-medium text-left transition-colors ${
                        item.active
                          ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Center Interactive Tasks */}
              <div className="p-6 md:p-7">
                <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/80">
                  <div>
                    <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      Today&apos;s Priorities
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Try checking a task below to preview live progress tracking
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    {completedPreviewCount} / {previewTasks.length} done
                  </span>
                </div>

                <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800/80">
                  {previewTasks.map((task) => (
                    <div
                      key={task.id}
                      className="py-3.5 flex items-start gap-3.5 group"
                    >
                      <button
                        type="button"
                        onClick={() => togglePreviewTask(task.id)}
                        aria-label={`Toggle "${task.title}"`}
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          task.done
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500 bg-white dark:bg-[#0D1425]'
                        }`}
                      >
                        {task.done && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-medium transition-colors ${
                            task.done
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                          <span
                            className={
                              task.priority === 'High'
                                ? 'text-amber-600 dark:text-amber-400 font-medium'
                                : 'text-slate-500 dark:text-slate-400'
                            }
                          >
                            {task.priority} priority
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{task.meta}</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Analysis Preview */}
              <div className="p-6 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0C1222] flex flex-col justify-between gap-6">
                <div>
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-2">
                    Weekly Insight
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    Your sharpest completion window is between 9:00 AM and 12:30 PM. Keep complex
                    study and design sessions before lunch.
                  </p>

                  <div className="mt-5 pt-5 border-t border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="text-slate-500 dark:text-slate-400">Daily completion</span>
                      <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                        {previewPct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                        style={{ width: `${previewPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onEnterWorkspace('dashboard')}
                  className="w-full py-2.5 px-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#10182B] hover:border-indigo-400 dark:hover:border-indigo-500 text-xs font-medium text-slate-800 dark:text-slate-100 transition-colors"
                >
                  Open full workspace
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Main Features — Asymmetric Editorial Bento Grid */}
        <section
          id="features"
          className="border-t border-slate-200 dark:border-slate-800 py-20 md:py-24"
        >
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 mb-3">
                Core Capabilities
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                One quiet workspace for tasks, time, and clarity.
              </h2>
              <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Every view shares the same tasks, events, and focus history so you never copy
                deadlines between disconnected apps.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-6 gap-5">
              {/* Feature 01 — Wide */}
              <div className="md:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-7 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mb-2">01.</p>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Personal Productivity Analyser
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                    Track completion percentages, most productive days, category time distribution,
                    and missed deadlines across daily, weekly, and monthly reports. Spot overloaded
                    days early with clear, plain-English recommendations.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Weekly completion</p>
                    <p className="font-mono tabular-nums text-xl font-semibold text-slate-900 dark:text-white mt-1">
                      80%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Peak focus day</p>
                    <p className="font-display text-xl font-semibold text-slate-900 dark:text-white mt-1">
                      Wednesday
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Focus logged</p>
                    <p className="font-mono tabular-nums text-xl font-semibold text-indigo-600 dark:text-indigo-400 mt-1">
                      5h 00m
                    </p>
                  </div>
                </div>
              </div>

              {/* Feature 02 */}
              <div className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-7 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mb-2">02.</p>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Structured Task Management
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Organize work, study, and personal commitments with priority levels, due times,
                    instant search, and daily or weekly views.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('tasks')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 w-fit"
                >
                  Open Task Manager <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Feature 03 */}
              <div className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-7 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mb-2">03.</p>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Unified Personal Calendar
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    See calendar events, task deadlines, and personal reminders side by side across
                    monthly, weekly, and hourly daily timelines.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('calendar')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 w-fit"
                >
                  Open Calendar <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Feature 04 — Wide */}
              <div className="md:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-7 flex flex-col justify-between gap-5">
                <div>
                  <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mb-2">04.</p>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Personal AI Productivity Assistant
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                    Write naturally about what you need to finish tomorrow. Daymark reads your real
                    schedule, avoids conflicts, recommends priority order, and adds time-blocked
                    tasks directly into your calendar.
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                    &ldquo;Tomorrow I need to study programming, complete my assignment, and attend
                    a meeting.&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('assistant')}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 whitespace-nowrap shrink-0"
                  >
                    Try AI Assistant <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Feature 05 */}
              <div className="md:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-7">
                <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mb-2">05.</p>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Reliable Reminder System
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Configure one-time or recurring reminders (daily, weekly, monthly) with overdue
                  recovery, browser alerts, and a clean notification tray.
                </p>
              </div>

              {/* Feature 06 */}
              <div className="md:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-7">
                <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mb-2">06.</p>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Distraction-Free Focus Timer
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Run Pomodoro focus blocks, short breaks, and long breaks linked directly to your
                  active tasks—automatically logging every focus minute into your reports.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1425] py-20 md:py-24"
        >
          <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-stretch">
            <div className="flex flex-col justify-center">
              <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 mb-3">
                How it works
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                From scattered commitments to a realistic daily plan.
              </h2>
              <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                A calm three-step rhythm that works whether you are balancing deep technical study,
                client milestones, or everyday errands.
              </p>

              <ol className="mt-8 space-y-6">
                {[
                  {
                    num: '01.',
                    title: 'Capture tasks and events without friction',
                    desc: 'Add tasks inline on your dashboard or tell the AI Assistant what tomorrow holds to generate prioritized time blocks.',
                  },
                  {
                    num: '02.',
                    title: 'Execute inside calm focus blocks',
                    desc: 'Follow your chronological daily schedule, stay ahead of recurring reminders, and track deep work with the built-in Pomodoro timer.',
                  },
                  {
                    num: '03.',
                    title: 'Review honest weekly patterns',
                    desc: 'Check your completion percentage, peak productive day, and workload balance in the Productivity Analyser to plan an even better next week.',
                  },
                ].map((step) => (
                  <li
                    key={step.num}
                    className="flex gap-4 pb-6 border-b border-slate-100 dark:border-slate-800/80 last:border-b-0 last:pb-0"
                  >
                    <span className="font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400 shrink-0 pt-0.5">
                      {step.num}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 aspect-[4/3] lg:aspect-auto lg:h-full">
              <ResilientPhoto
                src="/src/assets/images/workspace_desk_focus_1796611459675.jpg"
                alt="Sunlit minimalist oak desk with laptop and open linen notebook"
                fallbackTitle="Minimalist oak focus desk"
              />
            </div>
          </div>
        </section>

        {/* Benefits + Proof & Testimonials */}
        <section
          id="benefits"
          className="border-t border-slate-200 dark:border-slate-800 py-20 md:py-24"
        >
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 mb-3">
                Productivity Benefits
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                Less mental overhead. Measurable follow-through.
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] overflow-hidden flex flex-col">
                <div className="aspect-[4/3] border-b border-slate-200 dark:border-slate-800">
                  <ResilientPhoto
                    src="/src/assets/images/workspace_studio_sunlight_1796611458709.jpg"
                    alt="Sunlit architectural design studio worktable"
                    fallbackTitle="Sunlit architectural studio"
                  />
                </div>
                <div className="p-6 flex-1">
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Protect deep focus hours
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Detect overbooked days before they happen and distribute demanding tasks evenly
                    across your week.
                  </p>
                </div>
              </article>

              <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] overflow-hidden flex flex-col">
                <div className="aspect-[4/3] border-b border-slate-200 dark:border-slate-800">
                  <ResilientPhoto
                    src="/src/assets/images/workspace_calm_planning_1796611460764.jpg"
                    alt="Clean slate desk with minimalist display in natural light"
                    fallbackTitle="Calm planning workspace"
                  />
                </div>
                <div className="p-6 flex-1">
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Everything synchronized
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Task deadlines, calendar events, recurring reminders, and focus logs stay
                    aligned in one predictable interface.
                  </p>
                </div>
              </article>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-7 flex flex-col justify-between">
                <div>
                  <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mb-4" />
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Clarity over vanity streaks
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Daymark measures planned versus completed work, real focus minutes, and missed
                    deadlines—giving honest guidance you can act on tomorrow morning.
                  </p>
                </div>
                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('analytics')}
                    className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
                  >
                    Open Productivity Analyser
                  </button>
                </div>
              </div>
            </div>

            {/* Attributable Testimonials (Adjacent to Benefits) */}
            <div className="mt-16 pt-16 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  quote:
                    'Before Daymark I split tasks across sticky notes, calendar blocks, and a separate Pomodoro timer. Bringing all three together cut my morning planning down to three minutes.',
                  name: 'Rohan Kulkarni',
                  role: 'Senior Software Engineer, Northstar Labs',
                  initials: 'RK',
                },
                {
                  quote:
                    'The Productivity Analyser showed I was consistently overloading Tuesdays while leaving Thursdays light. Rebalancing my week reduced missed deadlines by half within a month.',
                  name: 'Meera Subramanian',
                  role: 'Staff Product Designer, Vellum Studio',
                  initials: 'MS',
                },
                {
                  quote:
                    'Typing my messy list of readings, assignments, and meetings into the AI Assistant and getting a realistic tomorrow schedule has become my nightly habit.',
                  name: 'Daniel Lin',
                  role: 'Graduate Researcher, Pacific Institute',
                  initials: 'DL',
                },
              ].map((t) => (
                <figure
                  key={t.name}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-6 flex flex-col justify-between gap-6"
                >
                  <blockquote className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                  <figcaption className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-display text-xs font-semibold flex items-center justify-center shrink-0">
                      {t.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {t.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {t.role}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1425] py-20 md:py-24"
        >
          <div className="max-w-3xl mx-auto px-6">
            <div className="text-center mb-10">
              <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 mb-2">FAQ</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Common questions
              </h2>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-sm"
                    >
                      <span className="font-display text-base font-medium text-slate-900 dark:text-white">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed pr-8">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Multi-Column Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-[#FAFAFC] dark:bg-[#090E1A] py-14">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12">
            <div>
              <span className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                <span className="w-6 h-6 rounded-md bg-indigo-600 text-white inline-flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
                Daymark
              </span>
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs">
                A calm personal productivity workspace for tasks, schedules, reminders, and
                focused time.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-3">
                Workspace
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('dashboard')}
                    className="hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Personal Dashboard
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('tasks')}
                    className="hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Task Management
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('calendar')}
                    className="hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Personal Calendar
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('focus')}
                    className="hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Focus Timer
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-3">
                Intelligence
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('analytics')}
                    className="hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Productivity Analyser
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('assistant')}
                    className="hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Personal AI Assistant
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('reminders')}
                    className="hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Reminder System
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-3">
                Preferences
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('settings')}
                    className="hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    Profile &amp; Settings
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="inline-flex items-center gap-2 hover:text-slate-900 dark:hover:text-white transition-colors"
                  >
                    {theme === 'dark' ? (
                      <>
                        <Sun className="w-3.5 h-3.5" /> Switch to Light Mode
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5" /> Switch to Dark Mode
                      </>
                    )}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <p>© 2026 Daymark. Built for focused daily work.</p>
            <button
              type="button"
              onClick={() => onEnterWorkspace('dashboard')}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors"
            >
              Launch Workspace
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
