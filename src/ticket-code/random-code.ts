// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

/** Sem I, L, O, 0 e 1, que se confundem quando alguém lê ou digita. */
export const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const ORDER_CODE_LENGTH = 6;
export const TICKET_ID_LENGTH = 8;

/** O índice 248 é o maior múltiplo de 31 em um byte: acima dele, o sorteio seria torto. */
const FAIR_LIMIT = 256 - (256 % CODE_ALPHABET.length);

export function randomCode(length: number): string {
  let code = '';
  while (code.length < length) {
    for (const byte of crypto.getRandomValues(new Uint8Array(length))) {
      if (byte < FAIR_LIMIT && code.length < length) {
        code += CODE_ALPHABET.charAt(byte % CODE_ALPHABET.length);
      }
    }
  }
  return code;
}
