// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { SiteFooter } from '../site-footer';
import { Hero } from './hero';
import { Lineup } from './lineup';
import { PracticalInfo } from './practical-info';
import { TicketShop } from './ticket-shop';

export function HomePage() {
  return (
    <>
      <main>
        <Hero />
        <Lineup />
        <TicketShop />
        <PracticalInfo />
      </main>
      <SiteFooter />
    </>
  );
}
