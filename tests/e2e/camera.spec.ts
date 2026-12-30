// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { expect, test } from '@playwright/test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import qrcode from 'qrcode-generator';
import { sampleRecords } from '../../src/box-office/sample-records';
import { TicketSigner } from '../../src/ticket-code/ticket-signer';

const WIDTH = 640;
const HEIGHT = 480;
const MODULE = 9;
const WHITE = 235;
const BLACK = 16;
const NEUTRAL_COLOR = 128;

/** Um vídeo de um quadro só, em Y4M, com o QR Code no meio: é o que a câmera de mentira filma. */
function videoOf(text: string): string {
  const code = qrcode(0, 'M');
  code.addData(text);
  code.make();
  const count = code.getModuleCount();
  const left = Math.floor((WIDTH - count * MODULE) / 2);
  const top = Math.floor((HEIGHT - count * MODULE) / 2);
  const light = Buffer.alloc(WIDTH * HEIGHT, WHITE);
  for (let y = 0; y < count * MODULE; y += 1) {
    for (let x = 0; x < count * MODULE; x += 1) {
      if (code.isDark(Math.floor(y / MODULE), Math.floor(x / MODULE))) {
        light[(top + y) * WIDTH + left + x] = BLACK;
      }
    }
  }
  const color = Buffer.alloc((WIDTH * HEIGHT) / 2, NEUTRAL_COLOR);
  const header = Buffer.from(`YUV4MPEG2 W${WIDTH} H${HEIGHT} F10:1 Ip A1:1 C420jpeg\nFRAME\n`);
  const file = join(mkdtempSync(join(tmpdir(), 'jangada-')), 'camera.y4m');
  writeFileSync(file, Buffer.concat([header, light, color]));
  return file;
}

/** As vendas de exemplo são sempre as mesmas, então dá para saber aqui um ingresso que vale lá. */
const sold = sampleRecords(Date.now()).orders.find(
  ({ status, tickets }) => status === 'paid' && tickets.every(({ usedAt }) => usedAt === null),
);
const ticket = sold?.tickets[0];
if (!ticket) throw new Error('As vendas de exemplo não têm ingresso válido.');
const video = videoOf(
  await new TicketSigner().codeFor({ ticketId: ticket.id, version: ticket.version }),
);

test.use({
  launchOptions: {
    args: [
      '--no-proxy-server',
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',
      `--use-file-for-fake-video-capture=${video}`,
    ],
  },
});

test('lê o ingresso pela câmera, dá entrada e barra a segunda leitura', async ({ page }) => {
  await page.goto('./portaria');
  await page.getByRole('button', { name: 'Abrir a câmera' }).click();
  const admitted = page.getByRole('dialog', { name: 'Pode entrar' });
  await expect(admitted).toContainText(ticket.holder, { timeout: 15_000 });
  await admitted.getByRole('button', { name: 'Próxima pessoa' }).click();
  await expect(page.getByRole('dialog', { name: 'Já entrou' })).toBeVisible({ timeout: 15_000 });
});
