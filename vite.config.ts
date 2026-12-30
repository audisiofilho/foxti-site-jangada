// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

const COPYRIGHT_BANNER =
  '/*! © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE. */\n';

/** A minificação apaga comentários; o aviso entra depois dela, no arquivo que vai ao ar. */
function copyrightBanner(): Plugin {
  return {
    name: 'copyright-banner',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === 'chunk') file.code = COPYRIGHT_BANNER + file.code;
        else if (file.fileName.endsWith('.css'))
          file.source = COPYRIGHT_BANNER + String(file.source);
      }
    },
  };
}

export default defineConfig({
  // Endereço do GitHub Pages. Para publicar na raiz de um domínio, use BASE_PATH=/.
  base: process.env.BASE_PATH ?? '/foxti-site-jangada/',
  plugins: [react(), copyrightBanner()],
  test: {
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
});
