import type { Recurrence } from '../types/daymark';

export function formatLocalDate(dateObj: Date = new Date()): string {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDate(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function offsetDate(days: number, baseDate: Date = new Date()): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + days);
  return formatLocalDate(d);
}

export function formatPrettyDate(str: string, todayStr: string = formatLocalDate()): string {
  if (!str) return '';
  const todayObj = parseLocalDate(todayStr);
  const tomorrowStr = offsetDate(1, todayObj);
  const yesterdayStr = offsetDate(-1, todayObj);
  if (str === todayStr) return 'Today';
  if (str === tomorrowStr) return 'Tomorrow';
  if (str === yesterdayStr) return 'Yesterday';
  return parseLocalDate(str).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return '';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return time24;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${suffix}`;
}

export function getNextOccurrenceDate(dateStr: string, recurring: Recurrence): string | null {
  if (recurring === 'none') return null;
  const d = parseLocalDate(dateStr);
  if (recurring === 'daily') {
    d.setDate(d.getDate() + 1);
  } else if (recurring === 'weekly') {
    d.setDate(d.getDate() + 7);
  } else if (recurring === 'monthly') {
    const originalDay = d.getDate();
    d.setMonth(d.getMonth() + 1);
    if (d.getDate() < originalDay) {
      d.setDate(0);
    }
  }
  return formatLocalDate(d);
}

export function getWeekDates(cursorDateStr: string, weekStartsOn: 'monday' | 'sunday'): string[] {
  const cursor = parseLocalDate(cursorDateStr);
  const offset =
    weekStartsOn === 'monday' ? (cursor.getDay() + 6) % 7 : cursor.getDay();
  const start = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - offset);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return formatLocalDate(d);
  });
}

export function getMonthGridDates(
  cursorDateStr: string,
  weekStartsOn: 'monday' | 'sunday'
): Array<{ dateStr: string; dayNum: number; isCurrentMonth: boolean }> {
  const cursor = parseLocalDate(cursorDateStr);
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1);
  const firstWeekday =
    weekStartsOn === 'monday' ? (firstDay.getDay() + 6) % 7 : firstDay.getDay();
  const gridStart = new Date(year, month, 1 - firstWeekday);

  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    return {
      dateStr: formatLocalDate(d),
      dayNum: d.getDate(),
      isCurrentMonth: d.getMonth() === month,
    };
  });
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'U';
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function uid(prefix: string = 'dm'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}
