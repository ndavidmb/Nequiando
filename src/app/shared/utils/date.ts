/** Fechas de día como `YYYY-MM-DD` en hora local, nunca ISO con hora (evita corrimientos de zona). */

const pad = (n: number): string => String(n).padStart(2, '0');

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function today(): string {
  return toDateKey(new Date());
}

export function addDays(key: string, days: number): string {
  const date = fromDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export function formatDayMonthYear(key: string): string {
  const [y, m, d] = key.split('-');
  return `${d}/${m}/${y}`;
}

/** Etiqueta corta para mostrar una fecha elegida: "Hoy", "Mañana" o DD/MM/AAAA. */
export function formatRelativeDay(key: string, now = today()): string {
  if (key === now) return 'Hoy';
  if (key === addDays(now, 1)) return 'Mañana';
  return formatDayMonthYear(key);
}
