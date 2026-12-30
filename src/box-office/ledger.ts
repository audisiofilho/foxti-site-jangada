// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { DAY, type Instant } from '../domain/calendar';
import { offerOf, type SectorOffer } from '../domain/lots';
import type { Order } from '../domain/order';
import { expireIfDue } from '../domain/order';
import { quoteCart, type AppliedCoupon, type Cart, type Quote } from '../domain/quote';
import { couponUses, occupancyOf } from '../domain/report';
import { RuleError } from '../domain/rule-error';
import type { LogAuthor, Records, RecordsStore } from './records';

export interface LedgerParts {
  store: RecordsStore;
  createSample: (now: Instant) => Records;
  clock?: () => Instant;
}

const LOG_LIMIT = 200;
/** Depois disto, o show de exemplo ficou perto demais: começa uma história nova. */
const SAMPLE_LIFETIME = 45 * DAY;

/** O livro da bilheteria: guarda os registros, o relógio e o preço de agora. */
export class Ledger {
  private readonly parts: LedgerParts;
  private readonly clock: () => Instant;
  private readonly listeners = new Set<() => void>();
  private current: Records;

  constructor(parts: LedgerParts) {
    this.parts = parts;
    this.clock = parts.clock ?? Date.now;
    this.current = this.loadOrCreate();
    parts.store.onChange(() => {
      this.current = this.loadOrCreate();
      this.emit();
    });
  }

  get records(): Records {
    return this.current;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  now(): Instant {
    return this.clock() + this.current.clockAhead;
  }

  offers(): SectorOffer[] {
    const now = this.now();
    const occupancy = occupancyOf(this.records.orders, now);
    return this.records.sectors.map((sector) => offerOf(sector, occupancy[sector.id], now));
  }

  findOrder(code: string): Order | null {
    return this.records.orders.find((order) => order.code === code) ?? null;
  }

  requireOrder(code: string): Order {
    const order = this.findOrder(code);
    if (!order) throw new RuleError('order-not-found');
    return order;
  }

  saveOrder(changed: Order): void {
    const before = this.findOrder(changed.code);
    if (before === changed) return;
    const orders = this.records.orders.map((order) =>
      order.code === changed.code ? changed : order,
    );
    const justPaid = before?.status !== 'paid' && changed.status === 'paid';
    const isCurrent = this.records.currentOrder === changed.code;
    this.commit(justPaid && isCurrent ? { orders, cart: {}, couponCode: null } : { orders });
    if (justPaid) this.log('Pagamento', `Compra ${changed.code} paga`);
  }

  log(author: LogAuthor, text: string): void {
    const entry = { at: this.now(), author, text };
    this.commit({ log: [entry, ...this.records.log].slice(0, LOG_LIMIT) });
  }

  priceOf(cart: Cart, couponCode: string | null): Quote {
    return quoteCart(cart, this.offers(), this.now(), this.appliedCoupon(couponCode));
  }

  expireHolds(): void {
    const now = this.now();
    const orders = this.records.orders.map((order) => expireIfDue(order, now));
    if (orders.some((order, index) => order !== this.records.orders[index])) {
      this.commit({ orders });
    }
  }

  /** Só anda para a frente: voltar no tempo deixaria vendas no futuro. */
  advanceClock(to: Instant): void {
    const ahead = to - this.clock();
    if (ahead <= this.records.clockAhead) return;
    this.commit({ clockAhead: ahead });
    this.expireHolds();
  }

  restart(): void {
    this.current = this.parts.createSample(this.clock());
    this.commit({});
  }

  commit(changes: Partial<Records>): void {
    this.current = { ...this.current, ...changes };
    this.parts.store.save(this.current);
    this.emit();
  }

  private appliedCoupon(code: string | null): AppliedCoupon | null {
    if (!code) return null;
    const { coupons, orders } = this.records;
    return {
      coupon: coupons.find((coupon) => coupon.code === code),
      uses: couponUses(orders, code, this.now()),
    };
  }

  private loadOrCreate(): Records {
    const saved = this.parts.store.load();
    const now = this.clock();
    return saved && now - saved.createdAt < SAMPLE_LIFETIME ? saved : this.parts.createSample(now);
  }

  private emit(): void {
    for (const listener of this.listeners) listener();
  }
}
