// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { lazy, Suspense, useEffect } from 'react';
import { Route, Router, Switch, useLocation } from 'wouter';
import { DemoBar } from '../demo/demo-bar';
import pages from '../pages.json';
import { HomePage } from '../site/home/home-page';
import { NotFoundPage } from '../site/not-found-page';
import { useBoxOffice } from './box-office-context';

const DetailsPage = lazy(() => import('../checkout/details-page'));
const PaymentPage = lazy(() => import('../checkout/payment-page'));
const MyTicketsPage = lazy(() => import('../my-tickets/my-tickets-page'));
const PanelPage = lazy(() => import('../panel/panel-page'));
const GatePage = lazy(() => import('../gate/gate-page'));

const HOLD_CHECK_INTERVAL = 5000;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

export function App() {
  const { ledger } = useBoxOffice();
  useEffect(() => {
    ledger.expireHolds();
    const timer = setInterval(() => ledger.expireHolds(), HOLD_CHECK_INTERVAL);
    return () => clearInterval(timer);
  }, [ledger]);

  return (
    <Router base={basePath}>
      <PageTitle />
      <DemoBar />
      <Suspense fallback={null}>
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/dados/*?" component={DetailsPage} />
          <Route path="/pagamento/*?" component={PaymentPage} />
          <Route path="/meus-ingressos/*?" component={MyTicketsPage} />
          <Route path="/painel/*?" component={PanelPage} />
          <Route path="/portaria/*?" component={GatePage} />
          <Route component={NotFoundPage} />
        </Switch>
      </Suspense>
    </Router>
  );
}

/** Página nova começa do topo e com o próprio título na aba. */
function PageTitle() {
  const [location] = useLocation();
  const path = location.replace(/(.)\/$/, '$1');
  useEffect(() => {
    const page = pages.find((candidate) => candidate.path === path);
    document.title = page?.title ?? 'Página não encontrada';
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [path]);
  return null;
}
