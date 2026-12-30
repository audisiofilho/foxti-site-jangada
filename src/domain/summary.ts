// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { SectorId } from './lots';
import type { Cents } from './money';
import type { PricedTicket, TicketKind } from './quote';

export interface SummaryLine {
  key: string;
  sectorId: SectorId;
  lotName: string;
  kind: TicketKind;
  count: number;
  total: Cents;
}

/** Junta ingressos iguais em uma linha só do resumo. */
export function summarize(tickets: readonly PricedTicket[]): SummaryLine[] {
  const lines = new Map<string, SummaryLine>();
  for (const { sectorId, lotName, kind, price } of tickets) {
    const key = [sectorId, lotName, kind].join('/');
    const line = lines.get(key) ?? { key, sectorId, lotName, kind, count: 0, total: 0 };
    lines.set(key, { ...line, count: line.count + 1, total: line.total + price });
  }
  return [...lines.values()];
}
