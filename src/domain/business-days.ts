// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, SATURDAY, SUNDAY, weekdayOf, type CalendarDay } from './calendar';

const FIXED_HOLIDAYS = new Set([
  '01-01',
  '04-21',
  '05-01',
  '09-07',
  '10-12',
  '11-02',
  '11-15',
  '11-20',
  '12-25',
]);

const DAYS_FROM_EASTER = {
  carnivalMonday: -48,
  carnivalTuesday: -47,
  goodFriday: -2,
  corpusChristi: 60,
};

/** Páscoa no calendário gregoriano, pelo método de Meeus, Jones e Butcher. */
export function easterOf(year: number): CalendarDay {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Feriado nacional, mais o Carnaval e o Corpus Christi, em que o banco também não abre. */
export function isBankHoliday(day: CalendarDay): boolean {
  if (FIXED_HOLIDAYS.has(day.slice(5))) return true;
  const easter = easterOf(Number(day.slice(0, 4)));
  return Object.values(DAYS_FROM_EASTER).some((distance) => addDays(easter, distance) === day);
}

export function isBusinessDay(day: CalendarDay): boolean {
  const weekday = weekdayOf(day);
  return weekday !== SATURDAY && weekday !== SUNDAY && !isBankHoliday(day);
}

/** Conta a partir do dia seguinte. Com zero, devolve o próprio dia ou o próximo dia útil. */
export function addBusinessDays(day: CalendarDay, amount: number): CalendarDay {
  let current = day;
  let left = amount;
  while (left > 0 || !isBusinessDay(current)) {
    current = addDays(current, 1);
    if (left > 0 && isBusinessDay(current)) left -= 1;
  }
  return current;
}
