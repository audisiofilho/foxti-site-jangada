// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Coupon } from '../domain/coupon';
import type { SectorId } from '../domain/lots';
import { openOrder, toTicket, type Order } from '../domain/order';
import { RuleError } from '../domain/rule-error';
import { ORDER_CODE_LENGTH, randomCode, TICKET_ID_LENGTH } from '../ticket-code/random-code';
import type { Ledger } from './ledger';

export interface Invitation {
  name: string;
  email: string;
  sectorId: SectorId;
  count: number;
}

/** O que a produção faz pelo painel. Cada ação fica no registro. */
export class ProducerDesk {
  private readonly ledger: Ledger;

  constructor(ledger: Ledger) {
    this.ledger = ledger;
  }

  toggleSector(sectorId: SectorId): void {
    const sectors = this.ledger.records.sectors.map((sector) =>
      sector.id === sectorId ? { ...sector, paused: !sector.paused } : sector,
    );
    this.ledger.commit({ sectors });
    const sector = sectors.find(({ id }) => id === sectorId);
    this.ledger.log(
      'Painel',
      `${sector?.paused ? 'Pausou' : 'Voltou a vender'} ${sector?.name ?? ''}`,
    );
  }

  addCoupon(coupon: Coupon): void {
    if (this.ledger.records.coupons.some(({ code }) => code === coupon.code)) {
      throw new RuleError('coupon-exists');
    }
    this.ledger.commit({ coupons: [coupon, ...this.ledger.records.coupons] });
    this.ledger.log('Painel', `Criou o cupom ${coupon.code}`);
  }

  toggleCoupon(code: string): void {
    const coupons = this.ledger.records.coupons.map((coupon) =>
      coupon.code === code ? { ...coupon, paused: !coupon.paused } : coupon,
    );
    this.ledger.commit({ coupons });
    const paused = coupons.find((coupon) => coupon.code === code)?.paused;
    this.ledger.log('Painel', `${paused ? 'Pausou' : 'Religou'} o cupom ${code}`);
  }

  /** Cortesia ocupa lugar, mas não passa pelo pagamento nem entra na conta das vendas. */
  issueCourtesy({ name, email, sectorId, count }: Invitation): Order {
    const quote = this.ledger.priceOf({ [sectorId]: { full: count } }, null);
    const now = this.ledger.now();
    const order: Order = {
      ...openOrder(
        {
          code: randomCode(ORDER_CODE_LENGTH),
          buyer: { name, email },
          tickets: quote.tickets.map((ticket) =>
            toTicket({ ...ticket, price: 0 }, randomCode(TICKET_ID_LENGTH), name),
          ),
          couponCode: null,
        },
        now,
      ),
      status: 'paid',
      paidAt: now,
      courtesy: true,
    };
    this.ledger.commit({ orders: [...this.ledger.records.orders, order] });
    this.ledger.log('Painel', `Emitiu ${count} cortesia(s), compra ${order.code}`);
    return order;
  }
}
