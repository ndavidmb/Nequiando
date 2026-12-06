import { addDays, formatDayMonthYear, today } from '../../../shared/utils/date';

import type { Task } from './task.model';

export interface TaskGroup {
  readonly key: string; // 'old' | 'today' | 'tomorrow' | YYYY-MM-DD
  readonly label: string; // 'Antiguas' | 'Hoy' | 'Mañana' | 'DD/MM/AAAA'
  readonly tasks: readonly Task[];
}

const FIXED: Record<string, { rank: string; label: string }> = {
  old: { rank: '0', label: 'Antiguas' },
  today: { rank: '1', label: 'Hoy' },
  tomorrow: { rank: '2', label: 'Mañana' },
};

/**
 * Agrupa por día en una sola pasada: Antiguas, Hoy, Mañana y cada fecha futura en orden ascendente.
 * Omite los grupos vacíos y ordena por creación dentro de cada grupo.
 */
export function groupByDay(tasks: readonly Task[], now = today()): TaskGroup[] {
  const tomorrow = addDays(now, 1);
  const buckets = new Map<string, Task[]>();
  for (const task of tasks) {
    const key = task.date < now ? 'old' : task.date === now ? 'today' : task.date === tomorrow ? 'tomorrow' : task.date;
    const bucket = buckets.get(key);
    if (bucket) bucket.push(task);
    else buckets.set(key, [task]);
  }
  const rank = (key: string): string => FIXED[key]?.rank ?? `3${key}`;
  return [...buckets.entries()]
    .sort(([a], [b]) => (rank(a) < rank(b) ? -1 : 1))
    .map(([key, list]) => ({
      key,
      label: FIXED[key]?.label ?? formatDayMonthYear(key),
      tasks: list.sort((a, b) => a.createdAt - b.createdAt),
    }));
}
