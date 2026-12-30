// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState, useSyncExternalStore } from 'react';
import { useSearchParams } from 'wouter';
import { useBoxOffice, useRecords } from '../app/box-office-context';
import { isOnline, watchConnection } from '../browser/offline';
import type { Order } from '../domain/order';
import { gateCount } from '../domain/report';
import type { GateVerdict } from '../domain/ticket';
import { DemoCredit } from '../site/demo-credit';
import { CaseButtons } from './case-buttons';
import styles from './gate-page.module.css';
import { NameSearch } from './name-search';
import { forge, readyCases, type ReadyCase } from './ready-cases';
import { Scanner } from './scanner';
import { VerdictScreen } from './verdict-screen';
import { verdictText, VIBRATIONS } from './verdicts';

export default function GatePage() {
  const { gate, ledger } = useBoxOffice();
  const { orders, ownOrders } = useRecords();
  const [search] = useSearchParams();
  const [verdict, setVerdict] = useState<GateVerdict | null>(null);
  const online = useSyncExternalStore(watchConnection, isOnline);
  const { inside, expected } = gateCount(orders);
  const mine = ownCases(ledger.findOrder(search.get('compra') ?? ownOrders[0] ?? ''));

  const check = async (code: string) => {
    const answer = await gate.checkIn(code);
    // No iPhone não existe vibração pela página: a cor e a palavra bastam.
    if ('vibrate' in navigator) navigator.vibrate(VIBRATIONS[verdictText(answer).tone]);
    setVerdict(answer);
  };

  const tryCase = async ({ ticket, forged }: ReadyCase) => {
    const code = await gate.codeFor(ticket);
    await check(forged ? forge(code) : code);
  };

  return (
    <>
      <main className={styles.page}>
        <div className={styles.columns}>
          <section className={styles.phone} aria-label="Leitor">
            <Scanner isPaused={verdict !== null} onCode={(code) => void check(code)} />
            <p className={styles.count}>
              <strong>{inside}</strong> de {expected} já entraram
            </p>
            <p className={styles.connection}>
              {online
                ? 'Depois de aberta, esta página funciona sem internet.'
                : 'Sem internet. A leitura continua funcionando.'}
            </p>
          </section>
          <div className={styles.side}>
            <h1>Portaria</h1>
            <p>
              Aponte a câmera para o QR Code de um ingresso desta demonstração. Sem câmera, toque em
              um dos casos e veja a resposta.
            </p>
            {mine.length > 0 && (
              <CaseButtons
                title="Sua compra"
                cases={mine}
                isMain
                onTry={(one) => void tryCase(one)}
              />
            )}
            <CaseButtons
              title="Casos prontos"
              cases={readyCases(orders)}
              onTry={(one) => void tryCase(one)}
            />
            <NameSearch
              onAdmit={({ id, version }) =>
                void tryCase({ label: '', explains: '', ticket: { id, version } })
              }
            />
          </div>
        </div>
      </main>
      <footer className={styles.footer}>
        <DemoCredit />
      </footer>
      {verdict && <VerdictScreen verdict={verdict} onNext={() => setVerdict(null)} />}
    </>
  );
}

function ownCases(order: Order | null): ReadyCase[] {
  if (order?.status !== 'paid') return [];
  return order.tickets.map((ticket) => ({
    label: ticket.holder,
    explains: ticket.usedAt === null ? 'Ler o QR Code' : 'Já entrou: ler de novo',
    ticket,
  }));
}
