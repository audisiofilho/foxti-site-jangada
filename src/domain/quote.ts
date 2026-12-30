// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Instant } from './calendar';
import { checkCoupon, type Coupon, type CouponProblem } from './coupon';
import type { SectorId, SectorOffer } from './lots';
import { allocate, sum, type Cents } from './money';
import { RuleError } from './rule-error';

export const MAX_TICKETS_PER_ORDER = 6;

export type TicketKind = 'full' | 'half';
export type Cart = Partial<Record<SectorId, Partial<Record<TicketKind, number>>>>;

export interface QuoteLine {
  sectorId: SectorId;
  sectorName: string;
  lotName: string;
  kind: TicketKind;
  count: number;
  unitPrice: Cents;
}

export interface PricedTicket {
  sectorId: SectorId;
  lotName: string;
  kind: TicketKind;
  price: Cents;
  discount: Cents;
}

export interface Quote {
  lines: QuoteLine[];
  tickets: PricedTicket[];
  subtotal: Cents;
  discount: Cents;
  total: Cents;
  couponProblem: CouponProblem | null;
}

export interface AppliedCoupon {
  coupon: Coupon | undefined;
  uses: number;
}

export function countInCart(cart: Cart): number {
  return sum(Object.values(cart).map(({ full = 0, half = 0 }) => full + half));
}

/** Quantos ainda dá para pôr no carrinho deste setor e deste tipo. */
export function roomFor(offer: SectorOffer, kind: TicketKind, cart: Cart): number {
  const { full = 0, half = 0 } = cart[offer.sector.id] ?? {};
  const byOrder = MAX_TICKETS_PER_ORDER - countInCart(cart);
  const byLot = offer.leftInLot - full - half;
  const byQuota = kind === 'half' ? offer.halvesLeft - half : Infinity;
  return Math.max(0, Math.min(byOrder, byLot, byQuota));
}

function linesOf(cart: Cart, offers: readonly SectorOffer[]): QuoteLine[] {
  return offers.flatMap((offer) => {
    const { full = 0, half = 0 } = cart[offer.sector.id] ?? {};
    if (full + half === 0) return [];
    if (!offer.lot || full + half > offer.leftInLot) throw new RuleError('not-enough-places');
    if (half > offer.halvesLeft) throw new RuleError('half-quota-over');
    const base = {
      sectorId: offer.sector.id,
      sectorName: offer.sector.name,
      lotName: offer.lot.name,
    };
    const lines: QuoteLine[] = [
      { ...base, kind: 'full', count: full, unitPrice: offer.fullPrice },
      { ...base, kind: 'half', count: half, unitPrice: offer.halfPrice },
    ];
    return lines.filter((line) => line.count > 0);
  });
}

export function quoteCart(
  cart: Cart,
  offers: readonly SectorOffer[],
  now: Instant,
  applied: AppliedCoupon | null = null,
): Quote {
  const count = countInCart(cart);
  if (count === 0) throw new RuleError('empty-cart');
  if (count > MAX_TICKETS_PER_ORDER) throw new RuleError('too-many-tickets');

  const lines = linesOf(cart, offers);
  const prices = lines.flatMap((line) =>
    Array.from({ length: line.count }, () => ({ line, price: line.unitPrice })),
  );
  const discountable = prices.map(({ line, price }) => (line.kind === 'full' ? price : 0));
  const { discount, problem } = applied
    ? checkCoupon(applied.coupon, applied.uses, sum(discountable), now)
    : { discount: 0, problem: null };
  // O desconto é repartido ingresso a ingresso: cada um guarda quanto custou de verdade.
  const shares = allocate(discount, discountable);

  const subtotal = sum(prices.map(({ price }) => price));
  return {
    lines,
    tickets: prices.map(({ line, price }, index) => ({
      sectorId: line.sectorId,
      lotName: line.lotName,
      kind: line.kind,
      price,
      discount: shares[index] ?? 0,
    })),
    subtotal,
    discount,
    total: subtotal - discount,
    couponProblem: problem,
  };
}
