// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, dayOf, HOUR, instantAt, MINUTE, type Instant } from '../domain/calendar';
import type { SectorId } from '../domain/lots';
import type { MethodId } from '../domain/payment-methods';
import { CODE_ALPHABET } from '../ticket-code/random-code';
import {
  LATEST_METHODS,
  METHOD_SHARES,
  SAMPLE_FIRST_NAMES,
  SAMPLE_LAST_NAMES,
  TICKETS_SOLD,
} from './sample-data';

export type Random = () => number;

export interface Party {
  sectorId: SectorId;
  full: number;
  half: number;
}

const SALES_DAYS = 34;
const FIRST_SALE_HOUR = 8;
const SALE_HOURS = 14;
const LARGEST_PARTY = 4;
const HALF_PRICE_CHANCE = 0.32;

/** Sorteio com semente: a cada visita, os mesmos nomes e valores. */
export function seededRandom(seed: number): Random {
  let state = seed;
  return () => {
    state = (state * 16_807) % 2_147_483_647;
    return state / 2_147_483_647;
  };
}

export function pick<T>(options: readonly T[], random: Random): T {
  const chosen = options[Math.floor(random() * options.length)];
  if (chosen === undefined) throw new RangeError('Lista vazia no sorteio.');
  return chosen;
}

export function sampleCode(length: number, random: Random): string {
  const alphabet = Array.from(CODE_ALPHABET);
  return Array.from({ length }, () => pick(alphabet, random)).join('');
}

export function sampleName(random: Random): string {
  return `${pick(SAMPLE_FIRST_NAMES, random)} ${pick(SAMPLE_LAST_NAMES, random)}`;
}

export function sampleMethod(random: Random): MethodId {
  let mark = random();
  for (const [method, share] of METHOD_SHARES) {
    if (mark < share) return method;
    mark -= share;
  }
  return 'pix';
}

/** Divide os ingressos vendidos em grupos de até 4 pessoas, em ordem sorteada. */
export function sampleParties(random: Random): Party[] {
  const parties: { party: Party; place: number }[] = [];
  for (const [sectorId, sold] of Object.entries(TICKETS_SOLD) as [SectorId, number][]) {
    let left = sold;
    while (left > 0) {
      const size = Math.min(left, 1 + Math.floor(random() ** 1.4 * LARGEST_PARTY));
      const half = random() < HALF_PRICE_CHANCE ? Math.ceil(random() * size) : 0;
      parties.push({ party: { sectorId, full: size - half, half }, place: random() });
      left -= size;
    }
  }
  return parties.sort((a, b) => a.place - b.place).map(({ party }) => party);
}

/** Em ordem de data, com mais venda perto de hoje. */
export function sampleTimes(count: number, now: Instant, random: Random): Instant[] {
  const latest = LATEST_METHODS.map((_, index) => now - 12 * MINUTE - index * HOUR);
  const older = Array.from({ length: count - latest.length }, () => {
    const daysAgo = 1 + Math.floor(random() ** 1.5 * SALES_DAYS);
    return instantAt(addDays(dayOf(now), -daysAgo), FIRST_SALE_HOUR + random() * SALE_HOURS);
  });
  return [...older, ...latest].sort((a, b) => a - b);
}
