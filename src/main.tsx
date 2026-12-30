// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import '@fontsource/shrikhand/latin-400.css';
import '@fontsource-variable/instrument-sans/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app';

const root = document.getElementById('root');
if (!root) throw new Error('A página não tem o elemento #root.');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
