// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState, type KeyboardEvent } from 'react';
import { useSearchParams } from 'wouter';
import { useBoxOffice, useRecords } from '../app/box-office-context';
import { EVENT } from '../domain/event';
import { DemoCredit } from '../site/demo-credit';
import { dayText } from '../text/format';
import { ActionLog } from './action-log';
import { Coupons } from './coupons';
import { Lots } from './lots';
import styles from './panel-page.module.css';
import { Participants } from './participants';
import { Payouts } from './payouts';
import { FreshSale } from './fresh-sale';
import { Sales } from './sales';

const TABS = [
  { id: 'vendas', label: 'Vendas', content: Sales },
  { id: 'receber', label: 'A receber', content: Payouts },
  { id: 'participantes', label: 'Participantes', content: Participants },
  { id: 'lotes', label: 'Lotes', content: Lots },
  { id: 'cupons', label: 'Cupons', content: Coupons },
  { id: 'registro', label: 'Registro', content: ActionLog },
] as const;

export default function PanelPage() {
  const { ledger } = useBoxOffice();
  const { eventDay } = useRecords();
  const [search] = useSearchParams();
  const [current, setCurrent] = useState<(typeof TABS)[number]['id']>('vendas');
  const freshOrder = ledger.findOrder(search.get('compra') ?? '');
  const Content = TABS.find(({ id }) => id === current)?.content ?? Sales;

  /** Setas trocam de aba, como pede o padrão de abas da WAI-ARIA. */
  const moveWithArrows = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const index = TABS.findIndex(({ id }) => id === current);
    const next = TABS[(index + step + TABS.length) % TABS.length];
    if (!next) return;
    setCurrent(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  return (
    <>
      <main className={styles.page}>
        <header className={styles.header}>
          <h1>Painel do show</h1>
          <p>
            {EVENT.name}, {dayText(eventDay)}. No site pronto, esta parte pede e-mail, senha e um
            segundo código.
          </p>
        </header>
        {freshOrder && <FreshSale order={freshOrder} />}
        <div
          role="tablist"
          aria-label="Partes do painel"
          className={styles.tabs}
          onKeyDown={moveWithArrows}
        >
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              id={`tab-${id}`}
              type="button"
              role="tab"
              aria-selected={id === current}
              aria-controls="panel-content"
              tabIndex={id === current ? 0 : -1}
              onClick={() => setCurrent(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div
          id="panel-content"
          role="tabpanel"
          aria-labelledby={`tab-${current}`}
          className={styles.content}
        >
          <Content />
        </div>
      </main>
      <footer className={styles.footer}>
        <DemoCredit />
      </footer>
    </>
  );
}
