// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, dayOf, weekdayOf, type CalendarDay, type Instant } from './calendar';
import { SECTOR_IDS, type Occupancy, type SectorId } from './lots';
import { sum, type Cents } from './money';
import { feeOf, holdsPlaces, netOf, totalOf, type Order } from './order';
import { METHOD_IDS, payoutDay, type MethodId } from './payment-methods';

export interface SalesTotals {
  orders: number;
  tickets: number;
  gross: Cents;
  fee: Cents;
  net: Cents;
}

export interface MethodSales extends SalesTotals {
  method: MethodId;
}

export interface Payout {
  day: CalendarDay;
  net: Cents;
  orders: number;
}

function isSale(order: Order): boolean {
  return order.status === 'paid' && !order.courtesy;
}

function totalsOf(orders: readonly Order[]): SalesTotals {
  return {
    orders: orders.length,
    tickets: sum(orders.map(({ tickets }) => tickets.length)),
    gross: sum(orders.map(totalOf)),
    fee: sum(orders.map(feeOf)),
    net: sum(orders.map(netOf)),
  };
}

export function salesTotals(orders: readonly Order[]): SalesTotals {
  return totalsOf(orders.filter(isSale));
}

export function salesByMethod(orders: readonly Order[]): MethodSales[] {
  const sales = orders.filter(isSale);
  return METHOD_IDS.map((method) => ({
    method,
    ...totalsOf(sales.filter(({ payment }) => payment?.method === method)),
  })).sort((a, b) => b.gross - a.gross);
}

export function refundedTotal(orders: readonly Order[]): Cents {
  return sum(orders.filter(({ status }) => status === 'refunded').map(totalOf));
}

/** Quanto entrou em cada um dos últimos dias, inclusive os dias sem venda. */
export function dailySales(
  orders: readonly Order[],
  now: Instant,
  days: number,
): { day: CalendarDay; gross: Cents; tickets: number }[] {
  const first = addDays(dayOf(now), 1 - days);
  return Array.from({ length: days }, (_, index) => {
    const day = addDays(first, index);
    const sales = orders.filter(
      (order) => isSale(order) && order.paidAt !== null && dayOf(order.paidAt) === day,
    );
    const { gross, tickets } = totalsOf(sales);
    return { day, gross, tickets };
  });
}

/** O valor líquido por dia em que cai na conta, do primeiro ao último. */
export function payouts(orders: readonly Order[]): Payout[] {
  const byDay = new Map<CalendarDay, Payout>();
  for (const order of orders.filter(isSale)) {
    if (!order.payment || order.paidAt === null) continue;
    const day = payoutDay(order.payment.method, dayOf(order.paidAt));
    const current = byDay.get(day) ?? { day, net: 0, orders: 0 };
    byDay.set(day, { day, net: current.net + netOf(order), orders: current.orders + 1 });
  }
  return [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day));
}

export interface PayoutPlan {
  received: Cents;
  upcoming: Cents;
  weeks: { from: CalendarDay; to: CalendarDay; net: Cents; orders: number }[];
}

const DAYS_IN_WEEK = 7;

function mondayOf(day: CalendarDay): CalendarDay {
  return addDays(day, -((weekdayOf(day) + DAYS_IN_WEEK - 1) % DAYS_IN_WEEK));
}

/** O que já caiu até hoje e o que ainda vai cair, semana a semana. */
export function payoutPlan(orders: readonly Order[], now: Instant): PayoutPlan {
  const today = dayOf(now);
  const schedule = payouts(orders);
  const future = schedule.filter(({ day }) => day > today);
  const weeks: PayoutPlan['weeks'] = [];
  for (const { day, net, orders: count } of future) {
    const from = mondayOf(day);
    const last = weeks.at(-1);
    if (last?.from === from) {
      last.net += net;
      last.orders += count;
    } else {
      weeks.push({ from, to: addDays(from, 4), net, orders: count });
    }
  }
  const upcoming = sum(future.map(({ net }) => net));
  return { received: sum(schedule.map(({ net }) => net)) - upcoming, upcoming, weeks };
}

export function pendingBoletos(orders: readonly Order[]): Order[] {
  return orders
    .filter(({ status, payment }) => status === 'awaiting' && payment?.method === 'boleto')
    .sort((a, b) => (a.payment?.dueOn ?? '').localeCompare(b.payment?.dueOn ?? ''));
}

export function occupancyOf(orders: readonly Order[], now: Instant): Record<SectorId, Occupancy> {
  const tickets = orders
    .filter((order) => holdsPlaces(order, now))
    .flatMap((order) => order.tickets);
  const occupancy = {} as Record<SectorId, Occupancy>;
  for (const id of SECTOR_IDS) {
    const inSector = tickets.filter(({ sectorId }) => sectorId === id);
    occupancy[id] = {
      taken: inSector.length,
      halves: inSector.filter(({ kind }) => kind === 'half').length,
    };
  }
  return occupancy;
}

/** Cupom gasta um uso quando a compra segura lugar. Compra vencida ou devolvida devolve o uso. */
export function couponUses(orders: readonly Order[], code: string, now: Instant): number {
  return orders.filter((order) => order.couponCode === code && holdsPlaces(order, now)).length;
}

export function gateCount(orders: readonly Order[]): { inside: number; expected: number } {
  const tickets = orders.filter(({ status }) => status === 'paid').flatMap((o) => o.tickets);
  return {
    inside: tickets.filter(({ usedAt }) => usedAt !== null).length,
    expected: tickets.length,
  };
}
