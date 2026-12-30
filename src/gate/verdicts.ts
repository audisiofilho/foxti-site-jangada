// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { GateVerdict } from '../domain/ticket';
import { dayTime } from '../text/format';

export type VerdictTone = 'good' | 'bad' | 'warning';

export interface VerdictText {
  tone: VerdictTone;
  title: string;
  advice: string;
}

/** O que a pessoa da portaria lê em um segundo: a palavra e o que fazer. */
export function verdictText(verdict: GateVerdict): VerdictText {
  switch (verdict.kind) {
    case 'admitted':
      return { tone: 'good', title: 'Pode entrar', advice: '' };
    case 'repeated': {
      const { usedAt } = verdict.ticket;
      return {
        tone: 'bad',
        title: 'Já entrou',
        advice: `Este ingresso passou aqui em ${usedAt === null ? 'outro momento' : dayTime(usedAt)}. Confira o documento de quem está na fila.`,
      };
    }
    case 'canceled':
      return {
        tone: 'bad',
        title: 'Cancelado',
        advice: 'A compra foi devolvida. Este ingresso não vale mais.',
      };
    case 'replaced':
      return {
        tone: 'bad',
        title: 'QR Code antigo',
        advice: 'O ingresso passou para outra pessoa. Só vale o QR Code novo.',
      };
    case 'unpaid':
      return {
        tone: 'warning',
        title: 'Falta pagar',
        advice: 'O pagamento desta compra ainda não foi confirmado.',
      };
    case 'fake':
      return {
        tone: 'bad',
        title: 'Falso',
        advice: 'A assinatura do QR Code não confere. Este ingresso não saiu da bilheteria.',
      };
  }
}

/** Um toque curto para entrar; três longos para barrar, que dá para sentir sem olhar. */
export const VIBRATIONS: Record<VerdictTone, number[]> = {
  good: [90],
  warning: [220, 120, 220],
  bad: [350, 120, 350, 120, 350],
};
