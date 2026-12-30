// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

/** Um momento, em milissegundos desde 1970. Quem chama passa o relógio. */
export type Instant = number;
/** Um dia no calendário de Fortaleza, como "2027-04-17". */
export type CalendarDay = string;

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** Fortaleza fica três horas atrás de Londres o ano inteiro, sem horário de verão. */
const FORTALEZA_OFFSET = -3 * HOUR;

export const SUNDAY = 0;
export const SATURDAY = 6;

export function dayOf(instant: Instant): CalendarDay {
  return new Date(instant + FORTALEZA_OFFSET).toISOString().slice(0, 10);
}

/** Aceita hora acima de 24: as 26h de sábado são as 2h de domingo. */
export function instantAt(day: CalendarDay, hour: number, minute = 0): Instant {
  return Date.parse(`${day}T00:00:00Z`) - FORTALEZA_OFFSET + hour * HOUR + minute * MINUTE;
}

export function endOfDay(day: CalendarDay): Instant {
  return instantAt(day, 24) - 1;
}

export function addDays(day: CalendarDay, amount: number): CalendarDay {
  return new Date(Date.parse(`${day}T00:00:00Z`) + amount * DAY).toISOString().slice(0, 10);
}

export function daysBetween(from: CalendarDay, to: CalendarDay): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY);
}

export function weekdayOf(day: CalendarDay): number {
  return new Date(`${day}T00:00:00Z`).getUTCDay();
}
