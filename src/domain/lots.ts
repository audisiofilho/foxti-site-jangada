// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, dayOf, daysBetween, type CalendarDay, type Instant } from './calendar';
import { percentOf, sum, type BasisPoints, type Cents } from './money';

export const SECTOR_IDS = ['pista', 'mar', 'deck'] as const;
export type SectorId = (typeof SECTOR_IDS)[number];

export const SECTOR_NAMES: Record<SectorId, string> = {
  pista: 'Pista',
  mar: 'Área do Mar',
  deck: 'Deck da Duna',
};

export interface Lot {
  name: string;
  price: Cents;
  quantity: number;
  /** Último dia de venda deste lote. */
  endsOn: CalendarDay;
}

export interface Sector {
  id: SectorId;
  name: string;
  detail: string;
  lots: Lot[];
  paused: boolean;
}

/** Lugares ocupados: ingressos pagos e reservas que ainda valem. */
export interface Occupancy {
  taken: number;
  halves: number;
}

export interface SectorOffer {
  sector: Sector;
  capacity: number;
  /** Nulo quando esgotou, quando as vendas fecharam ou quando a produção pausou. */
  lot: Lot | null;
  /** Quantos ainda saem pelo preço deste lote. */
  leftInLot: number;
  runningLow: boolean;
  nextLot: Lot | null;
  soldOut: boolean;
  fullPrice: Cents;
  halfPrice: Cents;
  halfQuota: number;
  halvesLeft: number;
}

/** Lei 12.933/2013: a meia-entrada é garantida em 40% dos ingressos. */
export const HALF_PRICE_QUOTA: BasisPoints = 4000;
const RUNNING_LOW: BasisPoints = 1500;

export function sectorsFor(eventDay: CalendarDay): Sector[] {
  return [
    {
      id: 'pista',
      name: SECTOR_NAMES.pista,
      detail: 'Areia, palco e barracas a noite toda',
      paused: false,
      lots: [
        { name: '1º lote', price: 6000, quantity: 120, endsOn: addDays(eventDay, -60) },
        { name: '2º lote', price: 7500, quantity: 200, endsOn: addDays(eventDay, -30) },
        { name: '3º lote', price: 9000, quantity: 180, endsOn: eventDay },
      ],
    },
    {
      id: 'mar',
      name: SECTOR_NAMES.mar,
      detail: 'Na frente do palco, com bar próprio',
      paused: false,
      lots: [
        { name: '1º lote', price: 12_000, quantity: 60, endsOn: addDays(eventDay, -45) },
        { name: '2º lote', price: 14_000, quantity: 60, endsOn: eventDay },
      ],
    },
    {
      id: 'deck',
      name: SECTOR_NAMES.deck,
      detail: 'Varanda alta, com mesa e garçom',
      paused: false,
      lots: [{ name: 'Lote único', price: 18_000, quantity: 40, endsOn: eventDay }],
    },
  ];
}

export function capacityOf(sector: Sector): number {
  return sum(sector.lots.map((lot) => lot.quantity));
}

/**
 * O lote vira por data ou por quantidade, o que vier antes. O que sobra de um lote
 * vencido pela data passa para o seguinte, porque a conta é sobre o setor inteiro.
 */
export function offerOf(sector: Sector, { taken, halves }: Occupancy, now: Instant): SectorOffer {
  const today = dayOf(now);
  let limit = 0;
  let current: { index: number; left: number } | null = null;
  for (const [index, lot] of sector.lots.entries()) {
    limit += lot.quantity;
    if (taken < limit && today <= lot.endsOn) {
      current = { index, left: limit - taken };
      break;
    }
  }
  const capacity = capacityOf(sector);
  const lot = current && !sector.paused ? (sector.lots[current.index] ?? null) : null;
  const leftInLot = lot && current ? current.left : 0;
  const halfQuota = percentOf(capacity, HALF_PRICE_QUOTA);
  return {
    sector,
    capacity,
    lot,
    leftInLot,
    runningLow: lot !== null && leftInLot <= percentOf(lot.quantity, RUNNING_LOW),
    nextLot: current && lot ? (sector.lots[current.index + 1] ?? null) : null,
    soldOut: taken >= capacity,
    fullPrice: lot?.price ?? 0,
    halfPrice: Math.floor((lot?.price ?? 0) / 2),
    halfQuota,
    halvesLeft: Math.max(0, halfQuota - halves),
  };
}

export function daysLeftInLot(lot: Lot, now: Instant): number {
  return daysBetween(dayOf(now), lot.endsOn);
}
