// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { beforeEach, describe, expect, it } from 'vitest';
import { addDays, endOfDay, instantAt, MINUTE } from '../domain/calendar';
import { chargedTotal, totalOf } from '../domain/order';
import { METHOD_IDS, type MethodId } from '../domain/payment-methods';
import { occupancyOf, salesTotals } from '../domain/report';
import { SimulatedGateway } from '../payment/simulated-gateway';
import { TicketSigner } from '../ticket-code/ticket-signer';
import { BoxOffice } from './box-office';
import type { Records, RecordsStore } from './records';
import { sampleRecords } from './sample-records';

const BUYER = { name: 'Marina Duarte', email: 'marina@exemplo.com' };

function memoryStore(): RecordsStore & { saved: Records | null } {
  return {
    saved: null,
    load() {
      return this.saved;
    },
    save(records) {
      this.saved = records;
    },
    onChange: () => undefined,
  };
}

let now: number;
let gateway: SimulatedGateway;
let store: ReturnType<typeof memoryStore>;
let office: BoxOffice;

beforeEach(() => {
  now = instantAt('2027-01-05', 15);
  gateway = new SimulatedGateway(0);
  store = memoryStore();
  office = new BoxOffice({
    store,
    gateway,
    signer: new TicketSigner('teste'),
    createSample: sampleRecords,
    clock: () => now,
  });
});

const pay = (code: string, method: MethodId, cardToken = 'teste-aprova', installments = 1) =>
  office.checkout.pay(code, { method, installments, cardToken });

function buy(full = 1, half = 0) {
  office.checkout.setCart('pista', 'full', full);
  office.checkout.setCart('pista', 'half', half);
  return office.checkout.placeOrder(BUYER, ['Marina Duarte', 'Caio Lima']);
}

const current = (code: string) => office.ledger.requireOrder(code);
const answerFor = (code: string, status: 'paid' | 'in-review') =>
  gateway.simulate(current(code).payment?.chargeId ?? '', { status });

describe('compra do começo ao fim', () => {
  it.each(METHOD_IDS)('paga com %s e a venda aparece no painel', async (method) => {
    const before = salesTotals(office.ledger.records.orders);
    const { code } = buy(1, 1);
    await pay(code, method);
    if (current(code).status === 'awaiting') answerFor(code, 'paid');
    const after = salesTotals(office.ledger.records.orders);
    expect(current(code).status).toBe('paid');
    expect(after.gross - before.gross).toBe(7500 + 3750);
    expect(after.tickets - before.tickets).toBe(2);
    expect(office.ledger.records.cart).toEqual({});
  });

  it('cobra os juros de quem compra e não conta como receita', async () => {
    const { code } = buy();
    await pay(code, 'credit', 'teste-aprova', 12);
    expect(totalOf(current(code))).toBe(7500);
    expect(chargedTotal(current(code))).toBeGreaterThan(7500);
  });

  it('recusou: troca de meio sem perder dados nem lugares', async () => {
    const { code } = buy();
    const taken = occupancyOf(office.ledger.records.orders, now).pista.taken;
    await pay(code, 'credit', 'teste-sem-limite');
    expect(current(code)).toMatchObject({ status: 'declined', buyer: BUYER });
    expect(occupancyOf(office.ledger.records.orders, now).pista.taken).toBe(taken);
    await pay(code, 'pix');
    answerFor(code, 'paid');
    expect(current(code).status).toBe('paid');
  });

  it('em análise: não deixa pagar de novo até o banco responder', async () => {
    const { code } = buy();
    await pay(code, 'credit', 'teste-em-analise');
    await expect(pay(code, 'pix')).rejects.toThrow('payment-in-review');
    answerFor(code, 'paid');
    expect(current(code).status).toBe('paid');
  });

  it('Pix trocado por boleto não confirma pela cobrança antiga', async () => {
    const { code } = buy();
    await pay(code, 'pix');
    const oldCharge = current(code).payment?.chargeId ?? '';
    await pay(code, 'boleto');
    gateway.simulate(oldCharge, { status: 'paid' });
    expect(current(code).status).toBe('awaiting');
  });
});

describe('reserva vencida', () => {
  it('solta os lugares e volta com o preço do lote de agora', async () => {
    const { code } = buy();
    await pay(code, 'pix');
    const { eventDay } = office.ledger.records;
    office.ledger.advanceClock(instantAt(addDays(eventDay, -10), 12));
    expect(current(code).status).toBe('expired');
    const reopened = office.checkout.reopen(code);
    expect(totalOf(reopened)).toBe(9000);
    expect(reopened.tickets[0]?.holder).toBe('Marina Duarte');
  });

  it('voltar e mudar os ingressos não segura lugar em dobro', () => {
    const before = occupancyOf(office.ledger.records.orders, now).pista.taken;
    buy(2);
    buy(1);
    expect(occupancyOf(office.ledger.records.orders, now).pista.taken).toBe(before + 1);
  });
});

describe('depois da compra', () => {
  it('passar o ingresso invalida o QR Code antigo e o novo entra uma vez só', async () => {
    const { code } = buy();
    await pay(code, 'applePay');
    const [ticket] = current(code).tickets;
    if (!ticket) throw new Error('sem ingresso');
    const oldCode = await office.gate.codeFor(ticket);
    office.afterSale.transfer(code, ticket.id, 'Caio Lima');
    const newCode = await office.gate.codeFor({ id: ticket.id, version: 2 });
    expect((await office.gate.checkIn(oldCode)).kind).toBe('replaced');
    expect((await office.gate.checkIn(newCode)).kind).toBe('admitted');
    expect((await office.gate.checkIn(newCode)).kind).toBe('repeated');
    expect((await office.gate.checkIn(newCode.replace('NJ1.', 'NJ1.2'))).kind).toBe('fake');
  });

  it('desistir devolve, solta o lugar e fecha depois de 7 dias', async () => {
    const { code } = buy();
    await pay(code, 'pix');
    answerFor(code, 'paid');
    now = endOfDay('2027-01-12') + MINUTE;
    await expect(office.afterSale.refund(code)).rejects.toThrow('refund-unavailable');
    now = endOfDay('2027-01-12');
    await office.afterSale.refund(code);
    expect(current(code).status).toBe('refunded');
  });
});

describe('painel', () => {
  it('cortesia ocupa lugar e não entra na conta das vendas', () => {
    const before = salesTotals(office.ledger.records.orders);
    const taken = occupancyOf(office.ledger.records.orders, now).mar.taken;
    office.producer.issueCourtesy({ ...BUYER, sectorId: 'mar', count: 2 });
    expect(salesTotals(office.ledger.records.orders)).toEqual(before);
    expect(occupancyOf(office.ledger.records.orders, now).mar.taken).toBe(taken + 2);
  });

  it('não deixa criar cupom repetido', () => {
    const [coupon] = office.ledger.records.coupons;
    if (!coupon) throw new Error('sem cupom');
    expect(() => office.producer.addCoupon(coupon)).toThrow('coupon-exists');
  });
});

describe('dados guardados', () => {
  it('voltam na próxima visita e recomeçam quando ficam velhos', () => {
    const { code } = buy();
    const reopen = () =>
      new BoxOffice({
        store,
        gateway,
        signer: new TicketSigner('teste'),
        createSample: sampleRecords,
        clock: () => now,
      });
    expect(reopen().ledger.findOrder(code)).not.toBeNull();
    now = instantAt('2027-03-05', 15);
    expect(reopen().ledger.findOrder(code)).toBeNull();
  });
});
