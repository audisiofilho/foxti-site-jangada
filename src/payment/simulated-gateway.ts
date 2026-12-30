// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ChargeOutcome } from '../domain/order';
import type { Charge, ChargeNotice, ChargeRequest, PaymentGateway } from './payment-gateway';
import { TEST_CARDS } from './test-cards';

const RESPONSE_DELAY_MS = 700;

const wait = (duration: number) => new Promise<void>((resolve) => setTimeout(resolve, duration));

/** Não segue o padrão do Pix (que começa com 000201), então nenhum banco reconhece. */
function pixCode({ orderCode, amount }: ChargeRequest): string {
  return `SEM VALOR. DEMONSTRACAO. NOITE DA JANGADA. COMPRA ${orderCode}. ${amount} CENTAVOS`;
}

/** Uma linha digitável de verdade tem só números. Esta tem "SEM VALOR" no meio. */
function boletoLine({ orderCode, amount }: ChargeRequest): string {
  return `00000.00000 SEM.VALOR ${orderCode} DEMO 0 ${String(amount).padStart(14, '0')}`;
}

function answerTo(request: ChargeRequest): Omit<Charge, 'id'> {
  switch (request.method) {
    case 'pix':
      return { payCode: pixCode(request), outcome: { status: 'awaiting' } };
    case 'boleto':
      return { payCode: boletoLine(request), outcome: { status: 'awaiting' } };
    case 'debit':
      return { payCode: null, outcome: { status: 'awaiting' } };
    case 'credit':
    case 'googlePay':
    case 'applePay': {
      const card = TEST_CARDS.find(({ token }) => token === request.cardToken);
      if (!card) throw new Error('O provedor simulado só aceita cartão de teste.');
      return { payCode: null, outcome: card.outcome };
    }
  }
}

/** Faz o papel do provedor sem sair do navegador: nada é cobrado e nada é enviado. */
export class SimulatedGateway implements PaymentGateway {
  private readonly listeners: ((notice: ChargeNotice) => void)[] = [];
  private readonly delay: number;

  constructor(delay = RESPONSE_DELAY_MS) {
    this.delay = delay;
  }

  async charge(request: ChargeRequest): Promise<Charge> {
    const answer = answerTo(request);
    await wait(this.delay);
    return { id: crypto.randomUUID(), ...answer };
  }

  async cancel(): Promise<void> {
    await wait(0);
  }

  async refund(): Promise<void> {
    await wait(this.delay);
  }

  onNotice(listener: (notice: ChargeNotice) => void): void {
    this.listeners.push(listener);
  }

  /** O que o banco faria sozinho: os botões da demonstração chamam isto. */
  simulate(chargeId: string, outcome: ChargeOutcome): void {
    for (const listener of this.listeners) listener({ chargeId, outcome });
  }
}
