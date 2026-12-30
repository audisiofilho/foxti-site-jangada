// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ReactNode } from 'react';
import { SiteFooter } from '../site/site-footer';
import { SiteHeader } from '../site/site-header';
import { VoyageSteps } from '../ui/voyage-steps';
import styles from './checkout-layout.module.css';

interface CheckoutLayoutProps {
  step: 1 | 2;
  title: string;
  summary?: ReactNode;
  children: ReactNode;
}

export function CheckoutLayout({ step, title, summary, children }: CheckoutLayoutProps) {
  return (
    <>
      <SiteHeader />
      <VoyageSteps current={step} />
      <main className={styles.page}>
        <h1 className="no-print">{title}</h1>
        <div className={summary ? styles.columns : undefined}>
          {summary && <aside className={`${styles.summary ?? ''} no-print`}>{summary}</aside>}
          <div className={styles.content}>{children}</div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
