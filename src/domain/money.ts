// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

/** Dinheiro é sempre inteiro, em centavos. */
export type Cents = number;
/** Taxa em centésimos de ponto percentual: 399 é 3,99%. */
export type BasisPoints = number;

const BASIS_POINTS_IN_WHOLE = 10_000;

export function percentOf(amount: Cents, rate: BasisPoints): Cents {
  return Math.round((amount * rate) / BASIS_POINTS_IN_WHOLE);
}

export function sum(amounts: readonly Cents[]): Cents {
  return amounts.reduce((total, amount) => total + amount, 0);
}

/**
 * Divide um valor na proporção dos pesos sem perder nem criar centavo:
 * os centavos que sobram vão para as maiores frações.
 */
export function allocate(total: Cents, weights: readonly number[]): Cents[] {
  const weightSum = sum(weights);
  if (weightSum === 0) return weights.map(() => 0);
  const exact = weights.map((weight) => (total * weight) / weightSum);
  const shares = exact.map(Math.floor);
  const byLargestFraction = exact
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  let left = total - sum(shares);
  for (const { index } of byLargestFraction) {
    if (left === 0) break;
    shares[index] = (shares[index] ?? 0) + 1;
    left -= 1;
  }
  return shares;
}
