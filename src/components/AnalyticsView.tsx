import { useState } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import type {
  AnalyticsRange,
  CalendarEvent,
  FocusSession,
  Task,
} from '../types/daymark';
import { computeProductivityReport } from '../utils/productivity';

interface AnalyticsViewProps {
  tasks: Task[];
  events: CalendarEvent[];
  focusSessions: FocusSession[];
}

export function AnalyticsView({ tasks, events, focusSessions }: AnalyticsViewProps) {
  const [range, setRange] = useState<AnalyticsRange>('weekly');
  const [hoveredDayIndex, setHoveredDayIndex] = useState<number | null>(null);

  const report = computeProductivityReport(tasks, events, focusSessions, range);
  const maxDayTasks = Math.max(3, ...report.daySeries.map((d) => d.totalTasks));
  const maxDayFocus = Math.max(60, ...report.daySeries.map((d) => d.focusMinutes));

  const focusHours = Math.floor(report.totalFocusMinutes / 60);
  const focusRemMins = report.totalFocusMinutes % 60;

  const linePoints = report.daySeries.map((d, idx) => {
    const x = 44 + idx * 68;
    const y = 152 - (d.focusMinutes / maxDayFocus) * 116;
    return { x, y, ...d };
  });
  const polylineStr = linePoints.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPolygonStr =
    linePoints.length > 0
      ? `${linePoints[0]!.x},152 ${polylineStr} ${linePoints[linePoints.length - 1]!.x},152`
      : '';

  return (
    <div className="space-y-6">
      {/* Header & Period Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Personal Productivity Analyser
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Understand how effectively you plan, complete tasks, and allocate focus time.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Report period"
          className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 self-start"
        >
          {(
            [
              { key: 'daily', label: 'Daily Report' },
              { key: 'weekly', label: 'Weekly Report' },
              { key: 'monthly', label: 'Monthly' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={range === item.key}
              onClick={() => setRange(item.key)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                range === item.key
                  ? 'bg-white dark:bg-[#1C2845] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Core KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Task Completion Rate
          </p>
          <p className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-900 dark:text-white">
            {report.completionRate}%
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {report.completedTasks} completed · {report.pendingTasks} incomplete
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Time Spent in Focus
          </p>
          <p className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-900 dark:text-white">
            {focusHours}h {focusRemMins}m
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Logged across {range} window
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Most Productive Day
          </p>
          <p className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-white">
            {report.mostProductiveDay ? report.mostProductiveDay.fullDay : 'No data'}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {report.mostProductiveDay
              ? `${report.mostProductiveDay.completedTasks} tasks · ${report.mostProductiveDay.focusMinutes}m focus`
              : 'Complete tasks to detect peak days'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Missed Deadlines
          </p>
          <p
            className={`mt-2 font-mono tabular-nums text-2xl font-semibold ${
              report.missedDeadlines > 0
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {report.missedDeadlines}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {report.missedDeadlines === 0
              ? 'All scheduled deadlines met'
              : 'Past-due incomplete tasks'}
          </p>
        </div>
      </div>

      {/* Actionable Insights Panel */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-6">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Personal Insights &amp; Time Patterns
          </h3>
          <span className="font-mono tabular-nums text-xs font-medium text-indigo-600 dark:text-indigo-400">
            Score {report.productivityScore}/100
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 pt-4 border-t border-slate-100 dark:border-slate-800/80">
          {report.insights.map((ins) => (
            <div key={ins.id} className="flex items-start gap-3">
              {ins.tone === 'positive' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : ins.tone === 'warning' ? (
                <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              )}
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {ins.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Two Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Completed vs Planned Bar Chart */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-6">
          <div className="flex items-baseline justify-between gap-2 mb-5">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Completed vs. Planned Tasks
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Last 7 days · Indigo indicates completed tasks
              </p>
            </div>
            {hoveredDayIndex !== null && report.daySeries[hoveredDayIndex] && (
              <span className="font-mono tabular-nums text-xs text-indigo-600 dark:text-indigo-400">
                {report.daySeries[hoveredDayIndex]!.fullDay}:{' '}
                {report.daySeries[hoveredDayIndex]!.completedTasks}/
                {report.daySeries[hoveredDayIndex]!.totalTasks}
              </span>
            )}
          </div>

          <svg
            viewBox="0 0 510 192"
            role="img"
            aria-label="Bar chart comparing completed and planned tasks across the past 7 days"
            className="w-full h-auto overflow-visible"
          >
            {[0, 0.5, 1].map((f) => {
              const y = 152 - f * 120;
              return (
                <line
                  key={f}
                  x1="20"
                  y1={y}
                  x2="495"
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeDasharray="3 3"
                />
              );
            })}
            {report.daySeries.map((day, idx) => {
              const x = 36 + idx * 66;
              const plannedH = (day.totalTasks / maxDayTasks) * 120;
              const doneH = (day.completedTasks / maxDayTasks) * 120;
              const isHover = hoveredDayIndex === idx;
              return (
                <g
                  key={day.date}
                  onMouseEnter={() => setHoveredDayIndex(idx)}
                  onMouseLeave={() => setHoveredDayIndex(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x}
                    y={152 - Math.max(4, plannedH)}
                    width="34"
                    height={Math.max(4, plannedH)}
                    rx="6"
                    className="fill-slate-100 dark:fill-slate-800/90 stroke-slate-200 dark:stroke-slate-700"
                  />
                  {day.completedTasks > 0 && (
                    <rect
                      x={x}
                      y={152 - doneH}
                      width="34"
                      height={doneH}
                      rx="6"
                      className={`transition-opacity ${
                        isHover ? 'fill-indigo-500' : 'fill-indigo-600 dark:fill-indigo-500'
                      }`}
                    />
                  )}
                  <text
                    x={x + 17}
                    y="174"
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[11px] font-sans"
                  >
                    {day.label}
                  </text>
                  <text
                    x={x + 17}
                    y={144 - Math.max(4, plannedH)}
                    textAnchor="middle"
                    className="fill-slate-600 dark:fill-slate-300 text-[10.5px] font-mono"
                  >
                    {day.completedTasks}/{day.totalTasks}
                  </text>
                </g>
              );
            })}
          </svg>
        </section>

        {/* Focus Time Trend Line Chart */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-6">
          <div className="flex items-baseline justify-between gap-2 mb-5">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Daily Focus Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Deep work minutes logged per day
              </p>
            </div>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              Peak {Math.max(0, ...report.daySeries.map((d) => d.focusMinutes))}m
            </span>
          </div>

          <svg
            viewBox="0 0 500 192"
            role="img"
            aria-label="Trend line chart showing daily focus minutes over the past 7 days"
            className="w-full h-auto overflow-visible"
          >
            <line
              x1="24"
              y1="152"
              x2="476"
              y2="152"
              className="stroke-slate-200 dark:stroke-slate-800"
            />
            <polygon
              points={areaPolygonStr}
              className="fill-indigo-500/10 dark:fill-indigo-500/15"
            />
            <polyline
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-indigo-600 dark:stroke-indigo-400"
              points={polylineStr}
            />
            {linePoints.map((pt) => (
              <g key={pt.date}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="4.5"
                  className="fill-white dark:fill-[#10182B] stroke-indigo-600 dark:stroke-indigo-400"
                  strokeWidth="2.2"
                />
                <text
                  x={pt.x}
                  y="174"
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-400 text-[11px] font-sans"
                >
                  {pt.label}
                </text>
                <text
                  x={pt.x}
                  y={pt.y - 11}
                  textAnchor="middle"
                  className="fill-slate-600 dark:fill-slate-300 text-[10.5px] font-mono"
                >
                  {pt.focusMinutes}m
                </text>
              </g>
            ))}
          </svg>
        </section>
      </div>

      {/* Category Breakdown */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-6">
        <div className="flex items-baseline justify-between gap-4 mb-5">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Activity Distribution by Category
          </h3>
          <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
            {report.totalTasks} tasks in period
          </span>
        </div>

        {report.categoryBreakdown.length > 0 ? (
          <div className="space-y-4">
            {report.categoryBreakdown.map((item) => (
              <div key={item.category}>
                <div className="flex items-baseline justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-800 dark:text-slate-100">
                    {item.category}
                  </span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {item.completedCount}/{item.count} done ({item.percentage}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-300"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No task activity recorded in this reporting window yet.
          </p>
        )}
      </section>
    </div>
  );
}
