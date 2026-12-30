// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { eventStart } from '../domain/event';
import type { SectorId } from '../domain/lots';
import {
  applyOutcome,
  openOrder,
  planPayment,
  reopenOrder,
  startPayment,
  toTicket,
  totalOf,
  type Buyer,
  type ChargeOutcome,
  type Order,
  type PaymentChoice,
  type Ticket,
} from '../domain/order';
import type { Cart, Quote, TicketKind } from '../domain/quote';
import { RuleError } from '../domain/rule-error';
import type { PaymentGateway } from '../payment/payment-gateway';
import { ORDER_CODE_LENGTH, randomCode, TICKET_ID_LENGTH } from '../ticket-code/random-code';
import type { Ledger } from './ledger';
import type { WaitlistEntry } from './records';

export interface PaymentRequest extends PaymentChoice {
  cardToken: string | null;
}

/** Descobre o carrinho que gerou esta compra, para refazer o preço. */
function cartOf(order: Order): Cart {
  const cart: Cart = {};
  for (const { sectorId, kind } of order.tickets) {
    const counts = (cart[sectorId] ??= {});
    counts[kind] = (counts[kind] ?? 0) + 1;
  }
  return cart;
}

/** O balcão da compra: carrinho, reserva e pagamento. */
export class CheckoutDesk {
  private readonly ledger: Ledger;
  private readonly gateway: PaymentGateway;

  constructor(ledger: Ledger, gateway: PaymentGateway) {
    this.ledger = ledger;
    this.gateway = gateway;
    gateway.onNotice(({ chargeId, outcome }) => this.receiveNotice(chargeId, outcome));
  }

  setCart(sectorId: SectorId, kind: TicketKind, count: number): void {
    const { cart } = this.ledger.records;
    this.ledger.commit({ cart: { ...cart, [sectorId]: { ...cart[sectorId], [kind]: count } } });
  }

  setCoupon(code: string | null): void {
    this.ledger.commit({ couponCode: code });
  }

  quote(): Quote {
    return this.ledger.priceOf(this.ledger.records.cart, this.ledger.records.couponCode);
  }

  /** Guarda os lugares por 30 minutos e abre a tela de pagamento. */
  placeOrder(buyer: Buyer, holders: readonly string[]): Order {
    if (this.ledger.now() >= eventStart(this.ledger.records.eventDay))
      throw new RuleError('sales-closed');
    this.releaseCurrentHold();
    const quote = this.quote();
    const order = openOrder(
      {
        code: randomCode(ORDER_CODE_LENGTH),
        buyer,
        tickets: quote.tickets.map((ticket, index) =>
          toTicket(ticket, randomCode(TICKET_ID_LENGTH), holders[index] ?? buyer.name),
        ),
        couponCode: quote.couponProblem ? null : this.ledger.records.couponCode,
      },
      this.ledger.now(),
    );
    this.ledger.commit({
      orders: [...this.ledger.records.orders, order],
      currentOrder: order.code,
      ownOrders: [order.code, ...this.ledger.records.ownOrders],
    });
    return order;
  }

  async pay(code: string, request: PaymentRequest): Promise<Order> {
    const order = this.ledger.requireOrder(code);
    const plan = planPayment(order, request, this.ledger.now(), this.ledger.records.eventDay);
    const charge = await this.gateway.charge({
      orderCode: code,
      amount: totalOf(order) + plan.interest,
      method: plan.method,
      installments: plan.installments,
      dueOn: plan.dueOn,
      cardToken: request.cardToken,
    });
    if (order.payment) await this.gateway.cancel(order.payment.chargeId);
    const now = this.ledger.now();
    const waiting = startPayment(
      order,
      { ...plan, chargeId: charge.id, declineReason: null, payCode: charge.payCode },
      now,
    );
    const answered =
      charge.outcome.status === 'awaiting'
        ? waiting
        : applyOutcome(waiting, charge.id, charge.outcome, now);
    this.ledger.saveOrder(answered);
    return answered;
  }

  /** Reserva vencida: guarda os lugares de novo, com o preço do lote de agora. */
  reopen(code: string): Order {
    const order = this.ledger.requireOrder(code);
    const quote = this.ledger.priceOf(cartOf(order), order.couponCode);
    const holders = [...order.tickets];
    const tickets = quote.tickets.map((priced): Ticket => {
      const place = holders.findIndex(
        ({ sectorId, kind }) => sectorId === priced.sectorId && kind === priced.kind,
      );
      const [previous] = holders.splice(place, 1);
      if (!previous) throw new RuleError('invalid-transition');
      return { ...previous, ...priced };
    });
    const reopened = {
      ...reopenOrder(order, tickets, this.ledger.now()),
      couponCode: quote.couponProblem ? null : order.couponCode,
    };
    this.ledger.saveOrder(reopened);
    this.ledger.commit({ currentOrder: code });
    return reopened;
  }

  /** Volta a uma compra que ficou para depois, como a do boleto. */
  resume(code: string): void {
    this.ledger.commit({ currentOrder: this.ledger.requireOrder(code).code });
  }

  joinWaitlist(entry: Omit<WaitlistEntry, 'at'>): void {
    const { waitlist } = this.ledger.records;
    const known = waitlist.some(
      ({ email, sectorId }) => email === entry.email && sectorId === entry.sectorId,
    );
    if (!known)
      this.ledger.commit({ waitlist: [...waitlist, { ...entry, at: this.ledger.now() }] });
  }

  private receiveNotice(chargeId: string, outcome: ChargeOutcome): void {
    const order = this.ledger.records.orders.find(({ payment }) => payment?.chargeId === chargeId);
    if (order) this.ledger.saveOrder(applyOutcome(order, chargeId, outcome, this.ledger.now()));
  }

  /** Quem volta e muda os ingressos não pode segurar os lugares da tentativa anterior. */
  private releaseCurrentHold(): void {
    const { currentOrder, orders, ownOrders } = this.ledger.records;
    const previous = orders.find(({ code }) => code === currentOrder);
    const isAbandoned =
      previous?.status === 'declined' ||
      (previous?.status === 'awaiting' && previous.payment === null);
    if (!previous || !isAbandoned) return;
    this.ledger.commit({
      orders: orders.filter((order) => order !== previous),
      ownOrders: ownOrders.filter((code) => code !== previous.code),
    });
  }
}
