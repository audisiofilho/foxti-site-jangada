// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addBusinessDays } from '../domain/business-days';
import { DAY, dayOf, instantAt, MINUTE, type Instant } from '../domain/calendar';
import { eventDayFor, eventEnd, eventStart } from '../domain/event';
import { installmentOptions } from '../domain/installments';
import { offerOf, sectorsFor } from '../domain/lots';
import {
  applyOutcome,
  openOrder,
  startPayment,
  toTicket,
  totalOf,
  type Order,
  type Payment,
} from '../domain/order';
import { boletoSchedule, type MethodId } from '../domain/payment-methods';
import { searchable } from '../domain/person';
import { quoteCart } from '../domain/quote';
import { refundOrder } from '../domain/refund';
import { couponUses, occupancyOf } from '../domain/report';
import { replaceTicket, transferTicket } from '../domain/ticket';
import { ORDER_CODE_LENGTH, TICKET_ID_LENGTH } from '../ticket-code/random-code';
import { RECORDS_VERSION, type LogEntry, type Records } from './records';
import { LATEST_METHODS, sampleCoupons } from './sample-data';
import {
  pick,
  sampleCode,
  sampleMethod,
  sampleName,
  sampleParties,
  sampleTimes,
  seededRandom,
  type Party,
  type Random,
} from './sample-draw';

const SEED = 20_270;
const BOLETO_PAID_AFTER = 2;

/** Vende pelas mesmas regras do site, para o painel fechar centavo a centavo. */
class SampleSales {
  readonly eventDay: string;
  readonly sectors: Records['sectors'];
  readonly coupons: Records['coupons'];
  readonly orders: Order[] = [];
  readonly random: Random = seededRandom(SEED);
  private readonly now: Instant;

  constructor(now: Instant) {
    this.now = now;
    this.eventDay = eventDayFor(dayOf(now));
    this.sectors = sectorsFor(this.eventDay);
    this.coupons = sampleCoupons(now, this.eventDay);
  }

  /** O grupo que passa do fim do lote compra em duas vezes, como faria no site. */
  sellAcrossLots(party: Party, at: Instant, method: MethodId, couponCode: string | null): void {
    const left = this.offersAt(at).find(({ sector }) => sector.id === party.sectorId)?.leftInLot;
    if (left === undefined || left >= party.full + party.half) {
      this.orders.push(this.settle(this.open(party, at, couponCode), method));
      return;
    }
    const half = Math.min(party.half, left);
    const first = { ...party, half, full: left - half };
    const second = { ...party, half: party.half - half, full: party.full - first.full };
    this.sellAcrossLots(first, at, method, couponCode);
    this.sellAcrossLots(second, at + MINUTE, method, null);
  }

  open(party: Party, at: Instant, couponCode: string | null): Order {
    const { random } = this;
    const coupon = this.coupons.find(({ code }) => code === couponCode);
    const uses = coupon ? couponUses(this.orders, coupon.code, at) : 0;
    const cart = { [party.sectorId]: { full: party.full, half: party.half } };
    const quote = quoteCart(cart, this.offersAt(at), at, coupon ? { coupon, uses } : null);
    const name = sampleName(random);
    const tickets = quote.tickets.map((ticket, index) =>
      toTicket(
        ticket,
        sampleCode(TICKET_ID_LENGTH, random),
        index === 0 ? name : sampleName(random),
      ),
    );
    return openOrder(
      {
        code: sampleCode(ORDER_CODE_LENGTH, random),
        buyer: { name, email: `${searchable(name).replace(' ', '.')}@exemplo.com` },
        tickets,
        couponCode: coupon && !quote.couponProblem ? coupon.code : null,
      },
      at,
    );
  }

  settle(order: Order, method: MethodId): Order {
    const payment = this.paymentFor(order, method);
    const waiting = startPayment(order, payment, order.createdAt);
    const paidAt =
      method === 'boleto'
        ? instantAt(addBusinessDays(dayOf(order.createdAt), BOLETO_PAID_AFTER), 9)
        : order.createdAt + 2 * MINUTE;
    if (paidAt > this.now) return waiting;
    return applyOutcome(waiting, payment.chargeId, { status: 'paid' }, paidAt);
  }

  private offersAt(at: Instant) {
    const occupancy = occupancyOf(this.orders, at);
    return this.sectors.map((sector) => offerOf(sector, occupancy[sector.id], at));
  }

  private paymentFor(order: Order, method: MethodId): Payment {
    const options = installmentOptions(totalOf(order));
    const option = method === 'credit' ? pick(options, this.random) : options[0];
    return {
      method,
      chargeId: `exemplo-${order.code}`,
      installments: option?.count ?? 1,
      interest: option?.interest ?? 0,
      declineReason: null,
      payCode: null,
      dueOn: method === 'boleto' ? boletoSchedule(order.createdAt).dueOn : null,
    };
  }
}

function couponFor(index: number, random: Random): string | null {
  if (index < 9) return 'PRIMEIROS';
  if (index < 26) return random() < 0.3 ? 'VERAO15' : null;
  return random() < 0.16 ? pick(['JANGADA10', 'JANGADA10', 'TURMA20'], random) : null;
}

/** Casos que a portaria e o painel precisam mostrar: devolução, cortesia, troca e entrada repetida. */
function addSpecialCases(sales: SampleSales, now: Instant): LogEntry[] {
  const { orders, eventDay } = sales;
  const soldAt = now - 6 * DAY;
  const refundedAt = now - 4 * DAY;
  for (const method of ['pix', 'credit'] as const) {
    const order = sales.settle(
      sales.open({ sectorId: 'pista', full: 2, half: 0 }, soldAt, null),
      method,
    );
    orders.push(refundOrder(order, refundedAt, eventStart(eventDay)));
  }

  const courtesy = sales.open({ sectorId: 'pista', full: 2, half: 0 }, now - 3 * DAY, null);
  orders.push({
    ...courtesy,
    status: 'paid',
    paidAt: courtesy.createdAt,
    courtesy: true,
    tickets: courtesy.tickets.map((ticket) => ({ ...ticket, price: 0 })),
  });

  const paid = orders.filter(
    ({ status, courtesy: isCourtesy }) => status === 'paid' && !isCourtesy,
  );
  const [used, passed] = [paid[3], paid[5]];
  const [usedTicket, passedTicket] = [used?.tickets[0], passed?.tickets[0]];
  if (!used || !passed || !usedTicket || !passedTicket) return [];
  const testedAt = now - 15 * MINUTE;
  orders[orders.indexOf(used)] = replaceTicket(used, { ...usedTicket, usedAt: testedAt });
  orders[orders.indexOf(passed)] = transferTicket(
    passed,
    passedTicket.id,
    sampleName(sales.random),
    now - 2 * DAY,
    eventEnd(eventDay),
  );
  return [
    { at: testedAt, author: 'Portaria', text: `Teste de entrada com o ingresso ${usedTicket.id}` },
    {
      at: now - 2 * DAY,
      author: 'Site',
      text: `Ingresso ${passedTicket.id} passou para outra pessoa`,
    },
    { at: now - 3 * DAY, author: 'Painel', text: `Emitiu 2 cortesias, compra ${courtesy.code}` },
    { at: refundedAt, author: 'Site', text: 'Duas compras devolvidas a pedido de quem comprou' },
  ];
}

export function sampleRecords(now: Instant): Records {
  const sales = new SampleSales(now);
  const { random, orders, eventDay, sectors, coupons } = sales;
  const parties = sampleParties(random);
  const times = sampleTimes(parties.length, now, random);
  for (const [index, party] of parties.entries()) {
    const fromLast = parties.length - 1 - index;
    const method = LATEST_METHODS[fromLast] ?? sampleMethod(random);
    sales.sellAcrossLots(party, times[index] ?? now, method, couponFor(index, random));
  }

  const newest = orders.at(-1);
  if (newest?.payment) {
    const waiting = { ...newest, status: 'awaiting' as const, paidAt: null };
    const { chargeId } = newest.payment;
    orders[orders.length - 1] = applyOutcome(
      waiting,
      chargeId,
      { status: 'in-review' },
      newest.createdAt,
    );
  }
  const log = addSpecialCases(sales, now);

  return {
    version: RECORDS_VERSION,
    createdAt: now,
    eventDay,
    clockAhead: 0,
    sectors,
    coupons,
    orders,
    waitlist: [
      { name: 'Iara Sales', email: 'iara.sales@exemplo.com', sectorId: 'deck', at: now - 2 * DAY },
      { name: 'Paulo Viana', email: 'paulo.viana@exemplo.com', sectorId: 'deck', at: now - DAY },
    ],
    log,
    cart: {},
    couponCode: null,
    currentOrder: null,
    ownOrders: [],
  };
}
