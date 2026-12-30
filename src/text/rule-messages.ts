// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { CouponProblem } from '../domain/coupon';
import type { DeclineReason } from '../domain/order';
import type { RefundBlock } from '../domain/refund';
import { RuleError, type RuleCode } from '../domain/rule-error';

const RULE_MESSAGES: Record<RuleCode, string> = {
  'sales-closed': 'A venda fechou, porque o show já começou.',
  'empty-cart': 'Escolha pelo menos um ingresso.',
  'too-many-tickets': 'Cada compra leva até 6 ingressos. Tire alguns e faça outra compra depois.',
  'not-enough-places':
    'Este lote não tem mais essa quantidade. Volte aos ingressos e escolha de novo.',
  'half-quota-over': 'A cota de meia-entrada deste setor acabou. Escolha a inteira ou outro setor.',
  'hold-expired': 'O tempo da reserva acabou. Guarde os lugares de novo para pagar.',
  'method-unavailable': 'Este meio de pagamento não dá mais tempo antes do show. Escolha outro.',
  'payment-in-review':
    'O banco ainda está analisando o cartão. Espere a resposta para não pagar duas vezes.',
  'invalid-transition': 'Esta compra já mudou. Atualize a página para ver como ela está.',
  'installments-unavailable': 'Este número de parcelas não vale para esta compra. Escolha outro.',
  'refund-unavailable': 'O prazo para desistir desta compra acabou.',
  'transfer-unavailable': 'Este ingresso não pode mais passar para outra pessoa.',
  'coupon-exists': 'Já existe um cupom com este código. Use outro.',
  'order-not-found': 'Nenhuma compra tem este código. Confira as 6 letras e números.',
};

const UNEXPECTED = 'Algo não deu certo. Atualize a página e tente de novo.';

export function messageFor(error: unknown): string {
  return error instanceof RuleError ? RULE_MESSAGES[error.code] : UNEXPECTED;
}

export const COUPON_MESSAGES: Record<CouponProblem, string> = {
  unknown: 'Este cupom não existe. Confira as letras.',
  paused: 'Este cupom está pausado pela produção.',
  expired: 'Este cupom já venceu.',
  'used-up': 'Este cupom já foi usado o número máximo de vezes.',
  'only-half-price': 'O cupom não acumula com a meia-entrada. Ele vale só para ingresso inteiro.',
  'below-minimum': 'O valor em ingressos inteiros ainda não chega ao mínimo deste cupom.',
};

export const DECLINE_MESSAGES: Record<DeclineReason, { title: string; advice: string }> = {
  'no-limit': {
    title: 'O cartão foi recusado por falta de limite',
    advice: 'Tente em mais vezes, use outro cartão ou pague com Pix.',
  },
  'denied-in-app': {
    title: 'A compra foi negada no aplicativo do banco',
    advice: 'Se foi sem querer, tente de novo. Também dá para pagar de outro jeito.',
  },
  risk: {
    title: 'O banco não aprovou depois da análise',
    advice: 'Nada foi cobrado. Ligue para o banco ou pague de outro jeito.',
  },
};

export const REFUND_BLOCKS: Record<RefundBlock, string> = {
  'not-paid': 'Esta compra não foi paga, então não há o que devolver.',
  courtesy: 'Cortesia não tem valor a devolver.',
  used: 'Um dos ingressos já entrou, então a compra não pode ser devolvida.',
  'event-started': 'O show já começou, então a compra não pode ser devolvida.',
  'too-late':
    'O prazo de 7 dias para desistir já passou. Você ainda pode passar o ingresso para outra pessoa.',
};
