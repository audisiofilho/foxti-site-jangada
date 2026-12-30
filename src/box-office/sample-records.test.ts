// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';
import { instantAt } from '../domain/calendar';
import { offerOf } from '../domain/lots';
import { sum } from '../domain/money';
import { METHOD_IDS } from '../domain/payment-methods';
import {
  couponUses,
  occupancyOf,
  payouts,
  pendingBoletos,
  salesByMethod,
  salesTotals,
} from '../domain/report';
import { sampleRecords } from './sample-records';

describe('vendas de exemplo', () => {
  // Manhã cedo, tarde, noite, véspera de Carnaval e fim de ano.
  it.each([
    instantAt('2026-12-30', 15),
    instantAt('2027-02-06', 0, 5),
    instantAt('2027-03-01', 6),
    instantAt('2027-08-15', 23, 50),
  ])('contam a mesma história em qualquer dia (%i)', (now) => {
    const { orders, sectors, coupons } = sampleRecords(now);
    const occupancy = occupancyOf(orders, now);
    const offers = Object.fromEntries(
      sectors.map((sector) => [sector.id, offerOf(sector, occupancy[sector.id], now)]),
    );
    expect(offers.pista?.lot?.name).toBe('2º lote');
    expect(offers.mar).toMatchObject({ runningLow: true, leftInLot: 6 });
    expect(offers.deck?.soldOut).toBe(true);
    for (const offer of Object.values(offers)) expect(offer.halvesLeft).toBeGreaterThan(0);

    for (const { gross } of salesByMethod(orders)) expect(gross).toBeGreaterThan(0);
    expect(salesByMethod(orders)).toHaveLength(METHOD_IDS.length);
    expect(sum(payouts(orders).map(({ net }) => net))).toBe(salesTotals(orders).net);
    expect(pendingBoletos(orders).length).toBeGreaterThanOrEqual(3);

    expect(new Set(orders.map(({ status }) => status))).toEqual(
      new Set(['paid', 'awaiting', 'in-review', 'refunded']),
    );
    expect(couponUses(orders, 'PRIMEIROS', now)).toBe(6);
    for (const coupon of coupons) {
      expect(couponUses(orders, coupon.code, now)).toBeLessThanOrEqual(coupon.maxUses);
    }
    const ids = orders.flatMap(({ tickets }) => tickets.map(({ id }) => id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const order of orders) expect(order.paidAt ?? 0).toBeLessThanOrEqual(now);
  });
});
