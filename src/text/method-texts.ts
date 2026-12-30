// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { MethodId } from '../domain/payment-methods';

export const METHOD_NAMES: Record<MethodId, string> = {
  pix: 'Pix',
  credit: 'Cartão de crédito',
  debit: 'Cartão de débito',
  boleto: 'Boleto',
  googlePay: 'Google Pay',
  applePay: 'Apple Pay',
};

/** Quando o ingresso sai, dito antes de escolher. */
export const METHOD_TIMING: Record<MethodId, string> = {
  pix: 'Ingresso na hora',
  credit: 'Ingresso na hora, se o banco aprovar',
  debit: 'Ingresso na hora, com confirmação no aplicativo do banco',
  boleto: 'Ingresso em até 2 dias úteis depois do pagamento',
  googlePay: 'Ingresso na hora',
  applePay: 'Ingresso na hora',
};

export const REFUND_ROUTES: Record<MethodId, string> = {
  pix: 'O valor volta pelo Pix, para a mesma conta que pagou.',
  credit:
    'O valor volta para o mesmo cartão. Dependendo do dia, aparece nesta fatura ou na próxima.',
  debit: 'O valor volta para a conta do mesmo cartão.',
  boleto:
    'Boleto não guarda a conta de quem pagou. No site pronto, você informa uma conta no nome de quem comprou.',
  googlePay: 'O valor volta para o cartão usado no Google Pay.',
  applePay: 'O valor volta para o cartão usado no Apple Pay.',
};
