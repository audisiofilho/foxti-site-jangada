// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';
import { instantAt, weekdayOf, daysBetween, addDays } from './calendar';
import { eventDayFor } from './event';
import { offerOf, sectorsFor, type Sector } from './lots';

const EVENT_DAY = '2027-04-17';
const TODAY = instantAt('2027-01-08', 12);

function sector(id: Sector['id']): Sector {
  const found = sectorsFor(EVENT_DAY).find((candidate) => candidate.id === id);
  if (!found) throw new Error(id);
  return found;
}

const offer = (id: Sector['id'], taken: number, now = TODAY, halves = 0) =>
  offerOf(sector(id), { taken, halves }, now);

describe('data do show', () => {
  it('é sempre um sábado, uns 100 dias à frente', () => {
    for (let shift = 0; shift < 14; shift += 1) {
      const today = addDays('2026-12-30', shift);
      const day = eventDayFor(today);
      expect(weekdayOf(day)).toBe(6);
      expect(daysBetween(today, day)).toBeGreaterThanOrEqual(97);
      expect(daysBetween(today, day)).toBeLessThanOrEqual(103);
    }
  });
});

describe('lote que vira sozinho', () => {
  it('começa no 1º lote e já mostra o preço do próximo', () => {
    const { lot, nextLot, leftInLot } = offer('pista', 0);
    expect([lot?.price, nextLot?.price, leftInLot]).toEqual([6000, 7500, 120]);
  });

  it('vira por quantidade no ingresso seguinte ao último do lote', () => {
    expect(offer('pista', 119).lot?.name).toBe('1º lote');
    expect(offer('pista', 119).leftInLot).toBe(1);
    expect(offer('pista', 120).lot?.name).toBe('2º lote');
  });

  it('vira por data e soma a sobra ao lote seguinte', () => {
    const lastDay = instantAt('2027-02-16', 23, 59);
    expect(offer('pista', 100, lastDay).lot?.name).toBe('1º lote');
    const nextDay = offer('pista', 100, lastDay + 60_000);
    expect(nextDay.lot?.name).toBe('2º lote');
    expect(nextDay.leftInLot).toBe(220);
  });

  it('só diz que restam poucos quando é verdade', () => {
    expect(offer('mar', 50).runningLow).toBe(false);
    expect(offer('mar', 51).runningLow).toBe(true);
    expect(offer('deck', 40).runningLow).toBe(false);
  });

  it('esgota quando a capacidade acaba, sem oferecer lote nem preço', () => {
    expect(offer('deck', 40)).toMatchObject({ soldOut: true, lot: null, leftInLot: 0 });
  });

  it('pausado não vende, mas também não diz que esgotou', () => {
    const paused = offerOf({ ...sector('mar'), paused: true }, { taken: 0, halves: 0 }, TODAY);
    expect(paused).toMatchObject({ lot: null, soldOut: false });
  });

  it('reserva 40% para a meia-entrada e desconta as já vendidas', () => {
    expect(offer('pista', 300, TODAY, 150)).toMatchObject({ halfQuota: 200, halvesLeft: 50 });
    expect(offer('pista', 300, TODAY, 200).halvesLeft).toBe(0);
  });
});
