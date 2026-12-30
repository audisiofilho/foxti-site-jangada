// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';
import { instantAt } from './calendar';
import { normalizeCouponCode, type Coupon } from './coupon';
import { offerOf, sectorsFor } from './lots';
import { allocate, sum } from './money';
import { quoteCart, roomFor, type Cart } from './quote';
import { RuleError } from './rule-error';

const NOW = instantAt('2027-01-08', 12);
const offers = sectorsFor('2027-04-17').map((sector) =>
  offerOf(sector, sector.id === 'mar' ? { taken: 57, halves: 47 } : { taken: 0, halves: 0 }, NOW),
);

const TEN_PERCENT: Coupon = {
  code: 'JANGADA10',
  benefit: { kind: 'percent', rate: 1000 },
  endsOn: '2027-01-08',
  maxUses: 5,
  minimum: 0,
  paused: false,
};

const quoteWith = (cart: Cart, coupon?: Coupon, uses = 0) =>
  quoteCart(cart, offers, NOW, coupon ? { coupon, uses } : null);

const codeOf = (action: () => unknown) => {
  try {
    action();
  } catch (error) {
    if (error instanceof RuleError) return error.code;
    throw error;
  }
  return null;
};

describe('divisão de centavos', () => {
  it('nunca perde nem cria centavo', () => {
    expect(allocate(100, [1, 1, 1])).toEqual([34, 33, 33]);
    expect(allocate(1, [7500, 7500, 12_000])).toEqual([0, 0, 1]);
    expect(allocate(500, [0, 0])).toEqual([0, 0]);
  });
});

describe('preço do carrinho', () => {
  it('soma inteira e meia pelo preço do lote atual', () => {
    const quote = quoteWith({ pista: { full: 2, half: 1 }, mar: { full: 1 } });
    expect(quote.total).toBe(2 * 6000 + 3000 + 12_000);
    expect(quote.tickets).toHaveLength(4);
  });

  it('recusa carrinho vazio e mais de 6 ingressos', () => {
    expect(codeOf(() => quoteWith({}))).toBe('empty-cart');
    expect(codeOf(() => quoteWith({ pista: { full: 7 } }))).toBe('too-many-tickets');
  });

  it('não vende mais do que resta no lote nem além da cota de meia', () => {
    expect(codeOf(() => quoteWith({ mar: { full: 4 } }))).toBe('not-enough-places');
    expect(codeOf(() => quoteWith({ mar: { half: 2 } }))).toBe('half-quota-over');
    expect(quoteWith({ mar: { half: 1, full: 2 } }).total).toBe(30_000);
  });

  it('diz quanto ainda cabe, pelo limite mais apertado', () => {
    const mar = offers[1];
    const pista = offers[0];
    if (!mar || !pista) throw new Error('setores');
    expect(roomFor(mar, 'full', {})).toBe(3);
    expect(roomFor(mar, 'half', {})).toBe(1);
    expect(roomFor(pista, 'full', { mar: { full: 2 }, pista: { full: 3 } })).toBe(1);
  });
});

describe('cupom', () => {
  it('desconta só das inteiras e deixa a meia como está', () => {
    const quote = quoteWith({ pista: { full: 1, half: 1 } }, TEN_PERCENT);
    expect(quote.discount).toBe(600);
    expect(quote.tickets.map((ticket) => ticket.discount)).toEqual([600, 0]);
  });

  it('reparte o desconto entre os ingressos e a soma fecha', () => {
    const coupon: Coupon = { ...TEN_PERCENT, benefit: { kind: 'amount', off: 2000 } };
    const quote = quoteWith({ pista: { full: 2 }, mar: { full: 1 } }, coupon);
    expect(sum(quote.tickets.map((ticket) => ticket.discount))).toBe(2000);
    expect(sum(quote.tickets.map((ticket) => ticket.price - ticket.discount))).toBe(quote.total);
  });

  it('nunca deixa o total negativo', () => {
    const coupon: Coupon = { ...TEN_PERCENT, benefit: { kind: 'amount', off: 99_999 } };
    expect(quoteWith({ pista: { full: 1, half: 1 } }, coupon).total).toBe(3000);
  });

  it.each([
    ['com carrinho só de meia', { pista: { half: 2 } }, TEN_PERCENT, 0, 'only-half-price'],
    ['pausado', { pista: { full: 1 } }, { ...TEN_PERCENT, paused: true }, 0, 'paused'],
    ['vencido', { pista: { full: 1 } }, { ...TEN_PERCENT, endsOn: '2027-01-07' }, 0, 'expired'],
    ['no limite de usos', { pista: { full: 1 } }, TEN_PERCENT, 5, 'used-up'],
    [
      'abaixo do mínimo',
      { pista: { full: 1, half: 5 } },
      { ...TEN_PERCENT, minimum: 6001 },
      0,
      'below-minimum',
    ],
  ] as const)('não vale %s', (_case, cart, coupon, uses, problem) => {
    const quote = quoteWith(cart, coupon, uses);
    expect([quote.discount, quote.couponProblem]).toEqual([0, problem]);
  });

  it('cupom que não existe avisa e mantém o preço', () => {
    const quote = quoteCart({ pista: { full: 1 } }, offers, NOW, { coupon: undefined, uses: 0 });
    expect([quote.total, quote.couponProblem]).toEqual([6000, 'unknown']);
  });

  it('aceita o código com espaço e em minúsculas', () => {
    expect(normalizeCouponCode(' jangada 10 ')).toBe('JANGADA10');
  });
});
