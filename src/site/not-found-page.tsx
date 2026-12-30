// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { ButtonLink } from '../ui/button';
import styles from './not-found-page.module.css';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

export function NotFoundPage() {
  return (
    <>
      <SiteHeader />
      <main className={styles.page}>
        <h1>Esta página não existe</h1>
        <p>O endereço pode ter mudado. Os ingressos continuam na página do show.</p>
        <ButtonLink href="/">Ir para a página do show</ButtonLink>
      </main>
      <SiteFooter />
    </>
  );
}
