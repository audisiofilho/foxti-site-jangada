// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Cents } from './money';

/** A tabela de juros mora só aqui. Os números são de exemplo. */
export const INSTALLMENT_POLICY = {
  maximum: 12,
  interestFree: 3,
  monthlyRate: 0.0199,
  smallestInstallment: 500,
};

export interface InstallmentOption {
  count: number;
  /** Valor de cada parcela. */
  each: Cents;
  /** A primeira leva os centavos que sobram da divisão sem juros. */
  first: Cents;
  total: Cents;
  interest: Cents;
}

function withoutInterest(amount: Cents, count: number): InstallmentOption {
  const each = Math.floor(amount / count);
  return { count, each, first: amount - each * (count - 1), total: amount, interest: 0 };
}

/** Tabela Price: parcelas iguais, com juros sobre o que falta pagar. */
function withInterest(amount: Cents, count: number): InstallmentOption {
  const rate = INSTALLMENT_POLICY.monthlyRate;
  const each = Math.round((amount * rate) / (1 - (1 + rate) ** -count));
  const total = each * count;
  return { count, each, first: each, total, interest: total - amount };
}

/** À vista sempre aparece; as outras linhas, só enquanto a parcela não fica pequena demais. */
export function installmentOptions(amount: Cents): InstallmentOption[] {
  const { maximum, interestFree, smallestInstallment } = INSTALLMENT_POLICY;
  return Array.from({ length: maximum }, (_, index) => index + 1)
    .map((count) =>
      count <= interestFree ? withoutInterest(amount, count) : withInterest(amount, count),
    )
    .filter((option) => option.count === 1 || option.each >= smallestInstallment);
}
