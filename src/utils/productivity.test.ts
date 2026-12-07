import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatLocalDate,
  formatPrettyDate,
  getMonthGridDates,
  getNextOccurrenceDate,
  getWeekDates,
  offsetDate,
} from './dates';
import {
  computeProductivityReport,
  filterTasks,
  getCalendarItemsForDate,
  isReminderMissed,
} from './productivity';
import { createInitialWorkspaceState } from './seed';

test('date helpers format and offset local dates accurately', () => {
  const base = new Date(2026, 4, 15); // May 15, 2026
  assert.equal(formatLocalDate(base), '2026-05-15');
  assert.equal(offsetDate(1, base), '2026-05-16');
  assert.equal(offsetDate(-2, base), '2026-05-13');
  assert.equal(formatPrettyDate('2026-05-15', '2026-05-15'), 'Today');
  assert.equal(formatPrettyDate('2026-05-16', '2026-05-15'), 'Tomorrow');
  assert.equal(formatPrettyDate('2026-05-14', '2026-05-15'), 'Yesterday');
});

test('recurring reminder calculates next daily, weekly, and monthly dates', () => {
  assert.equal(getNextOccurrenceDate('2026-05-15', 'none'), null);
  assert.equal(getNextOccurrenceDate('2026-05-15', 'daily'), '2026-05-16');
  assert.equal(getNextOccurrenceDate('2026-05-15', 'weekly'), '2026-05-22');
  assert.equal(getNextOccurrenceDate('2026-01-31', 'monthly'), '2026-02-28');
});

test('calendar grid helpers return 7 week days and 42 month cells', () => {
  const weekMon = getWeekDates('2026-05-15', 'monday');
  assert.equal(weekMon.length, 7);
  assert.equal(weekMon[0], '2026-05-11'); // Monday

  const monthCells = getMonthGridDates('2026-05-15', 'monday');
  assert.equal(monthCells.length, 42);
  assert.equal(monthCells.filter((c) => c.isCurrentMonth).length, 31);
});

test('filterTasks supports search, category, status, and daily/weekly scopes', () => {
  const base = new Date(2026, 4, 15);
  const seed = createInitialWorkspaceState(base);
  const today = formatLocalDate(base);

  const dailyPending = filterTasks(
    seed.tasks,
    { search: '', status: 'pending', category: 'all', priority: 'all', scope: 'daily' },
    today
  );
  assert.equal(dailyPending.length, 2);

  const studyTasks = filterTasks(
    seed.tasks,
    { search: 'distributed', status: 'all', category: 'Study', priority: 'all', scope: 'all' },
    today
  );
  assert.equal(studyTasks.length, 1);
  assert.equal(studyTasks[0]?.id, 't2');
});

test('isReminderMissed detects past-date and earlier-today uncompleted reminders', () => {
  assert.equal(
    isReminderMissed(
      {
        id: 'r1',
        title: 'Past',
        description: '',
        date: '2026-05-14',
        time: '18:00',
        recurring: 'none',
        completed: false,
        notified: false,
      },
      '2026-05-15',
      '09:00'
    ),
    true
  );

  assert.equal(
    isReminderMissed(
      {
        id: 'r2',
        title: 'Later today',
        description: '',
        date: '2026-05-15',
        time: '14:00',
        recurring: 'none',
        completed: false,
        notified: false,
      },
      '2026-05-15',
      '09:00'
    ),
    false
  );
});

test('computeProductivityReport computes accurate completion rate, missed deadlines, peak day, and insights', () => {
  const base = new Date(2026, 4, 15);
  const seed = createInitialWorkspaceState(base);
  const today = formatLocalDate(base);

  const report = computeProductivityReport(
    seed.tasks,
    seed.events,
    seed.focusSessions,
    'weekly',
    today
  );

  assert.equal(report.daySeries.length, 7);
  assert.equal(report.missedDeadlines, 1); // h3 yesterday incomplete
  assert.equal(report.totalTasks, 13);
  assert.equal(report.completedTasks, 10);
  assert.equal(report.completionRate, 77);
  assert.equal(report.totalFocusMinutes, 300);
  assert.ok(report.mostProductiveDay !== null);
  assert.equal(report.mostProductiveDay?.date, offsetDate(-2, base));
  assert.ok(report.insights.length >= 3);
  assert.ok(report.productivityScore > 50 && report.productivityScore <= 100);
});

test('getCalendarItemsForDate merges and sorts events, task deadlines, and reminders chronologically', () => {
  const base = new Date(2026, 4, 15);
  const seed = createInitialWorkspaceState(base);
  const today = formatLocalDate(base);

  const items = getCalendarItemsForDate(today, seed.events, seed.tasks, seed.reminders);
  assert.equal(items.length, 8);
  assert.equal(items[0]?.time, '09:00');
  for (let i = 1; i < items.length; i++) {
    assert.ok(items[i - 1]!.time <= items[i]!.time);
  }
});
