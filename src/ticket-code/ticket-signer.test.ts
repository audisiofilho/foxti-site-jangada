// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { describe, expect, it } from 'vitest';
import { TicketSigner } from './ticket-signer';
import { CODE_ALPHABET, randomCode } from './random-code';

const signer = new TicketSigner('chave de teste');

describe('assinatura do QR Code', () => {
  it('lê de volta o ingresso que assinou', async () => {
    const code = await signer.codeFor({ ticketId: 'ABCD2345', version: 3 });
    expect(await signer.read(code)).toEqual({ ticketId: 'ABCD2345', version: 3 });
    expect(await signer.read(` ${code}\n`)).not.toBeNull();
  });

  it('recusa versão trocada, ingresso trocado e outra chave', async () => {
    const code = await signer.codeFor({ ticketId: 'ABCD2345', version: 1 });
    expect(await signer.read(code.replace('.1.', '.2.'))).toBeNull();
    expect(await signer.read(code.replace('ABCD', 'ABCE'))).toBeNull();
    expect(await new TicketSigner('outra').read(code)).toBeNull();
  });

  it('recusa texto que não é ingresso', async () => {
    for (const text of ['', 'https://exemplo.com', 'NJ1.ABCD2345.1', 'NJ1..1.AAAA']) {
      expect(await signer.read(text)).toBeNull();
    }
  });
});

describe('código da compra', () => {
  it('usa só letras e números que não se confundem', () => {
    const code = randomCode(400);
    expect(code).toHaveLength(400);
    expect(Array.from(code).every((char) => CODE_ALPHABET.includes(char))).toBe(true);
  });
});
