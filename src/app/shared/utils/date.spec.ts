import { addDays, formatDayMonthYear, toDateKey, today } from './date';

describe('date', () => {
  afterEach(() => vi.useRealTimers());

  it('today devuelve la fecha local en formato YYYY-MM-DD', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 5, 23, 30));

    expect(today()).toBe('2026-12-05');
  });

  it('toDateKey rellena mes y día con ceros', () => {
    expect(toDateKey(new Date(2026, 0, 3))).toBe('2026-01-03');
  });

  it('addDays cruza el cambio de mes y de año', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('addDays acepta días negativos', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('formatDayMonthYear muestra DD/MM/AAAA', () => {
    expect(formatDayMonthYear('2026-12-20')).toBe('20/12/2026');
  });
});
