// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { defineConfig } from '@playwright/test';

const PORT = 4327;

/** Testes no navegador, em cima da build de verdade e no endereço do GitHub Pages. */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 2,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}/foxti-site-jangada/`,
    // Usa o Google Chrome já instalado, sem baixar navegador.
    channel: 'chrome',
    launchOptions: { args: ['--no-proxy-server'] },
    locale: 'pt-BR',
    // De propósito, um fuso diferente do show: o site tem que mostrar a hora de Fortaleza.
    timezoneId: 'America/Manaus',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'celular',
      use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    },
    { name: 'computador', use: { viewport: { width: 1366, height: 768 } } },
  ],
  webServer: {
    command: `npm run preview -- --port ${PORT} --strictPort --bypass-lock`,
    url: `http://localhost:${PORT}/foxti-site-jangada/`,
    reuseExistingServer: false,
  },
});
