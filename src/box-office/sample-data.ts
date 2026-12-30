// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { addDays, dayOf, type CalendarDay, type Instant } from '../domain/calendar';
import type { Coupon } from '../domain/coupon';
import type { SectorId } from '../domain/lots';
import type { MethodId } from '../domain/payment-methods';

const FIRST_NAMES =
  'Ana Bruno Carla Davi Elisa Felipe Gabi Heitor Iara João Karine Lucas Marina Nando Olívia Paulo Rafaela Samuel Tainá Vitor Yasmin Caio Bia Téo Nina Rui';
const LAST_NAMES =
  'Alencar Barros Cardoso Duarte Farias Gomes Holanda Lima Moreira Nogueira Pinheiro Queiroz Rocha Sales Teixeira Viana Xavier';

export const SAMPLE_FIRST_NAMES = FIRST_NAMES.split(' ');
export const SAMPLE_LAST_NAMES = LAST_NAMES.split(' ');

/** Pista no 2º lote, Área do Mar no fim do 1º e Deck esgotado, para mostrar os três casos. */
export const TICKETS_SOLD: Record<SectorId, number> = { pista: 176, mar: 54, deck: 40 };

/** Da compra mais nova para trás: garante boleto aguardando e cartão em análise no painel. */
export const LATEST_METHODS: readonly MethodId[] = [
  'credit',
  'boleto',
  'pix',
  'boleto',
  'googlePay',
  'boleto',
  'debit',
  'applePay',
];

export const METHOD_SHARES: readonly (readonly [MethodId, number])[] = [
  ['pix', 0.46],
  ['credit', 0.27],
  ['boleto', 0.1],
  ['debit', 0.08],
  ['googlePay', 0.05],
  ['applePay', 0.04],
];

export function sampleCoupons(now: Instant, eventDay: CalendarDay): Coupon[] {
  return [
    {
      code: 'JANGADA10',
      benefit: { kind: 'percent', rate: 1000 },
      endsOn: addDays(eventDay, -7),
      maxUses: 200,
      minimum: 0,
      paused: false,
    },
    {
      code: 'TURMA20',
      benefit: { kind: 'amount', off: 2000 },
      endsOn: addDays(eventDay, -30),
      maxUses: 100,
      minimum: 20_000,
      paused: false,
    },
    {
      code: 'PRIMEIROS',
      benefit: { kind: 'percent', rate: 1500 },
      endsOn: addDays(eventDay, -30),
      maxUses: 6,
      minimum: 0,
      paused: false,
    },
    {
      code: 'VERAO15',
      benefit: { kind: 'percent', rate: 1500 },
      endsOn: addDays(dayOf(now), -3),
      maxUses: 50,
      minimum: 0,
      paused: false,
    },
  ];
}
