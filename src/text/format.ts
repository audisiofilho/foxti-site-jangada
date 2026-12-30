// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CalendarDay, Instant } from '../domain/calendar';
import type { Cents } from '../domain/money';

const TIME_ZONE = 'America/Fortaleza';

const moneyFormat = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const rateFormat = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  maximumFractionDigits: 2,
});
const longDay = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' });
const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'UTC' });
const shortDay = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  timeZone: 'UTC',
});
const clock = new Intl.DateTimeFormat('pt-BR', { timeStyle: 'short', timeZone: TIME_ZONE });
const dayAndClock = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
});

export const money = (amount: Cents) => moneyFormat.format(amount / 100);

/** 0.0199 vira "1,99%" */
export const rateText = (rate: number) => rateFormat.format(rate);

/** "17 de abril de 2027" */
export const dayText = (day: CalendarDay) => longDay.format(new Date(`${day}T00:00:00Z`));

/** "sábado, 17 de abril de 2027" */
export const dayWithWeekday = (day: CalendarDay) =>
  `${weekday.format(new Date(`${day}T00:00:00Z`))}, ${dayText(day)}`;

/** "17/04" */
export const dayMonth = (day: CalendarDay) => shortDay.format(new Date(`${day}T00:00:00Z`));

/** "17/04 (sábado)" sem o "-feira" */
export const dayMonthWeekday = (day: CalendarDay) =>
  `${dayMonth(day)}, ${weekday.format(new Date(`${day}T00:00:00Z`)).replace('-feira', '')}`;

export const timeText = (instant: Instant) => clock.format(instant);
export const dayTime = (instant: Instant) => dayAndClock.format(instant).replace(', ', ' às ');

/** 17 vira "17h" e 24.5 vira "0h30". */
export function hourText(hour: number): string {
  const whole = Math.floor(hour) % 24;
  const minutes = Math.round((hour % 1) * 60);
  return `${whole}h${minutes ? String(minutes).padStart(2, '0') : ''}`;
}

/** "29:41" */
export function countdownText(milliseconds: number): string {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

export const ticketsText = (count: number) => plural(count, 'ingresso', 'ingressos');

export const percentText = (part: number, whole: number) =>
  whole === 0 ? '0%' : `${Math.round((part / whole) * 100)}%`;

export const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
