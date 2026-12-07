import { useState } from 'react';
import { Check, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { Priority, Task, TaskCategory } from '../types/daymark';
import { formatLocalDate, formatPrettyDate, formatTime12h } from '../utils/dates';
import { filterTasks } from '../utils/productivity';

interface TasksViewProps {
  tasks: Task[];
  onOpenNewTask: () => void;
  onEditTask: (task: Task) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export function TasksView({
  tasks,
  onOpenNewTask,
  onEditTask,
  onToggleTask,
  onDeleteTask,
}: TasksViewProps) {
  const [scope, setScope] = useState<'all' | 'daily' | 'weekly'>('all');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | TaskCategory>('all');
  const [priority, setPriority] = useState<'all' | Priority>('all');
  const [status, setStatus] = useState<'all' | 'pending' | 'completed'>('all');

  const today = formatLocalDate();
  const filtered = filterTasks(tasks, { search, status, category, priority, scope }, today);

  const pending = filtered
    .filter((t) => !t.completed)
    .sort((a, b) => `${a.dueDate} ${a.dueTime}`.localeCompare(`${b.dueDate} ${b.dueTime}`));
  const completed = filtered
    .filter((t) => t.completed)
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate));

  const renderTaskRow = (task: Task) => {
    const isOverdue = !task.completed && task.dueDate < today;
    return (
      <div
        key={task.id}
        className="py-4 px-5 flex items-start gap-3.5 hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors group"
      >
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
              : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500 bg-white dark:bg-[#0B1222]'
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
          {task.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              {task.description}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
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
            <span aria-hidden="true">·</span>
            <span
              className={`font-mono tabular-nums ${
                isOverdue ? 'text-rose-600 dark:text-rose-400 font-medium' : ''
              }`}
            >
              {formatPrettyDate(task.dueDate, today)}
              {task.dueTime ? ` at ${formatTime12h(task.dueTime)}` : ''}
              {isOverdue ? ' (Overdue)' : ''}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEditTask(task)}
            aria-label={`Edit "${task.title}"`}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteTask(task.id)}
            aria-label={`Delete "${task.title}"`}
            className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Task time horizon"
          className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 self-start"
        >
          {(
            [
              { key: 'all', label: 'All Tasks' },
              { key: 'daily', label: 'Daily View' },
              { key: 'weekly', label: 'Weekly View' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={scope === tab.key}
              onClick={() => setScope(tab.key)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                scope === tab.key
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
          onClick={onOpenNewTask}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      {/* Search & Filter Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] p-3.5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="tasks-search" className="sr-only">
            Search tasks
          </label>
          <input
            id="tasks-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks by title, notes, or category..."
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0B1222] pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-[#0B1222] focus:border-indigo-500"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value as 'all' | TaskCategory)}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1222] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All categories</option>
          <option value="Work">Work</option>
          <option value="Study">Study</option>
          <option value="Personal">Personal</option>
          <option value="Health">Health</option>
          <option value="Finance">Finance</option>
        </select>

        <select
          aria-label="Filter by priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value as 'all' | Priority)}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1222] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All priorities</option>
          <option value="high">High priority</option>
          <option value="medium">Medium priority</option>
          <option value="low">Low priority</option>
        </select>

        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value as 'all' | 'pending' | 'completed')}
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1222] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
        >
          <option value="all">Pending &amp; Completed</option>
          <option value="pending">Pending only</option>
          <option value="completed">Completed only</option>
        </select>
      </div>

      {/* Pending Section */}
      {status !== 'completed' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Pending
            </h2>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {pending.length} {pending.length === 1 ? 'task' : 'tasks'}
            </span>
          </div>
          {pending.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {pending.map(renderTaskRow)}
            </div>
          ) : (
            <div className="py-10 px-6 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No pending tasks match your current filters.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Completed Section */}
      {status !== 'pending' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#10182B] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Completed
            </h2>
            <span className="font-mono tabular-nums text-xs text-emerald-600 dark:text-emerald-400">
              {completed.length} finished
            </span>
          </div>
          {completed.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {completed.map(renderTaskRow)}
            </div>
          ) : (
            <div className="py-8 px-6 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No completed tasks in this view yet.
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
