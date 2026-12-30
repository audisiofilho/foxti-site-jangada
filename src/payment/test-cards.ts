// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ChargeOutcome } from '../domain/order';

export interface TestCard {
  token: string;
  label: string;
  explains: string;
  /** Começa com zeros: nenhuma bandeira usa, então nenhum sistema aceita. */
  number: string;
  outcome: ChargeOutcome;
}

export const TEST_CARD_HOLDER = 'CARTAO DE TESTE';
export const TEST_CARD_EXPIRY = '00/00';
export const TEST_CARD_CODE = '000';

export const TEST_CARDS: readonly TestCard[] = [
  {
    token: 'teste-aprova',
    label: 'Aprova',
    explains: 'O ingresso sai na hora',
    number: '0000 0000 0000 0001',
    outcome: { status: 'paid' },
  },
  {
    token: 'teste-sem-limite',
    label: 'Recusa por falta de limite',
    explains: 'Você troca de cartão ou de meio e não perde a reserva',
    number: '0000 0000 0000 0002',
    outcome: { status: 'declined', reason: 'no-limit' },
  },
  {
    token: 'teste-em-analise',
    label: 'Fica em análise',
    explains: 'O banco pede um tempo antes de responder',
    number: '0000 0000 0000 0003',
    outcome: { status: 'in-review' },
  },
];
