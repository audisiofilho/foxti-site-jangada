// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';
import { MONDAY_NOON as NOW, order, paidOrder, ticket } from './order.fixture';
import { participantsOf, searchParticipants } from './participants';

const people = participantsOf([
  paidOrder({
    tickets: [ticket({ holder: 'Olívia Rocha' }), ticket({ id: 'T2', usedAt: NOW })],
  }),
  paidOrder({ code: 'ZZZ999', status: 'refunded', createdAt: NOW + 1 }),
  order({ code: 'BBB222' }),
  order({ status: 'expired' }),
]);

describe('lista de participantes', () => {
  it('traz uma linha por ingresso, com a situação de cada um, e larga as reservas vencidas', () => {
    expect(people.map(({ status }) => status)).toEqual(['canceled', 'valid', 'inside', 'waiting']);
  });

  it('acha por nome sem acento, código da compra e número do ingresso', () => {
    const found = (text: string) => searchParticipants(people, text).map((one) => one.ticket.id);
    expect(found('olivia')).toEqual(['T1']);
    expect(found('zzz9')).toEqual(['T1']);
    expect(found('t2')).toEqual(['T2']);
    expect(found('  ')).toHaveLength(4);
    expect(found('ninguém')).toEqual([]);
  });
});
