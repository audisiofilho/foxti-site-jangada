// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CalendarDay, Instant } from '../domain/calendar';
import type { Coupon } from '../domain/coupon';
import type { Sector, SectorId } from '../domain/lots';
import type { Order } from '../domain/order';
import type { Cart } from '../domain/quote';

/** Sobe quando o formato muda: dado antigo é trocado por um exemplo novo. */
export const RECORDS_VERSION = 1;

export type LogAuthor = 'Site' | 'Painel' | 'Portaria' | 'Pagamento';

export interface LogEntry {
  at: Instant;
  author: LogAuthor;
  text: string;
}

export interface WaitlistEntry {
  name: string;
  email: string;
  sectorId: SectorId;
  at: Instant;
}

export interface Records {
  version: number;
  createdAt: Instant;
  eventDay: CalendarDay;
  /** Quanto a pessoa adiantou o relógio da demonstração. */
  clockAhead: number;
  sectors: Sector[];
  coupons: Coupon[];
  orders: Order[];
  waitlist: WaitlistEntry[];
  log: LogEntry[];
  cart: Cart;
  couponCode: string | null;
  /** A compra que está sendo paga neste navegador. */
  currentOrder: string | null;
  /** Compras feitas neste navegador, da mais nova para a mais antiga. */
  ownOrders: string[];
}

/** Onde os dados ficam. Na demonstração, é o próprio navegador. */
export interface RecordsStore {
  load(): Records | null;
  save(records: Records): void;
  /** Outra aba do mesmo navegador mudou os dados. */
  onChange(listener: () => void): void;
}
