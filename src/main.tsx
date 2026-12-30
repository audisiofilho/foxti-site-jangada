// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import '@fontsource/shrikhand/latin-400.css';
import '@fontsource-variable/instrument-sans/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/app';
import { BoxOfficeContext } from './app/box-office-context';
import { BoxOffice } from './box-office/box-office';
import { sampleRecords } from './box-office/sample-records';
import { localRecords } from './browser/local-records';
import { keepPagesOffline } from './browser/offline';
import { SimulatedGateway } from './payment/simulated-gateway';
import { TicketSigner } from './ticket-code/ticket-signer';

const root = document.getElementById('root');
if (!root) throw new Error('A página não tem o elemento #root.');

const bank = new SimulatedGateway();
const office = new BoxOffice({
  store: localRecords,
  gateway: bank,
  signer: new TicketSigner(),
  createSample: sampleRecords,
});

createRoot(root).render(
  <StrictMode>
    <BoxOfficeContext value={{ office, bank }}>
      <App />
    </BoxOfficeContext>
  </StrictMode>,
);

keepPagesOffline();
