// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import {
  addDays,
  instantAt,
  SATURDAY,
  weekdayOf,
  type CalendarDay,
  type Instant,
} from './calendar';

export interface LineupSlot {
  /** Hora contada a partir do dia do show: 24.5 é meia-noite e meia. */
  hour: number;
  name: string;
  detail: string;
}

export const EVENT = {
  name: 'Noite da Jangada',
  venue: 'Arena da Praia',
  city: 'Fortaleza',
  address: 'Avenida da Praia, 1000, Fortaleza, CE',
  startHour: 17,
  endHour: 26,
  lineup: [
    { hour: 17, name: 'Abertura do portão', detail: 'Barracas e som ambiente' },
    { hour: 18, name: 'Trio Pé de Duna', detail: 'Forró pé de serra' },
    { hour: 20, name: 'Lia Carnaúba', detail: 'Voz e guitarra baiana' },
    { hour: 22, name: 'Banda Maré Cheia', detail: 'Show principal' },
    { hour: 24.5, name: 'DJ Seu Vento', detail: 'Até as 2h' },
  ] satisfies LineupSlot[],
};

const DAYS_AHEAD = 97;

/** Um sábado de 97 a 103 dias à frente, para a demonstração não envelhecer. */
export function eventDayFor(today: CalendarDay): CalendarDay {
  let day = addDays(today, DAYS_AHEAD);
  while (weekdayOf(day) !== SATURDAY) day = addDays(day, 1);
  return day;
}

export function eventStart(eventDay: CalendarDay): Instant {
  return instantAt(eventDay, EVENT.startHour);
}

export function eventEnd(eventDay: CalendarDay): Instant {
  return instantAt(eventDay, EVENT.endHour);
}
