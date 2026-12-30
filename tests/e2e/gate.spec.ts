// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { expect, test } from '@playwright/test';

const CASES = [
  ['Válido', 'Pode entrar'],
  ['Meia-entrada', 'Pode entrar'],
  ['Repetido', 'Já entrou'],
  ['Cancelado', 'Cancelado'],
  ['Passado adiante', 'QR Code antigo'],
  ['Falso', 'Falso'],
] as const;

test('cada caso pronto dá a resposta certa em tela cheia', async ({ page }) => {
  await page.goto('./portaria');
  for (const [name, answer] of CASES) {
    await page.getByRole('button', { name: new RegExp(`^${name}`) }).click();
    const dialog = page.getByRole('dialog', { name: answer });
    await expect(dialog).toBeVisible();
    const box = await dialog.boundingBox();
    expect(box?.width).toBe(page.viewportSize()?.width);
    await dialog.getByRole('button', { name: 'Próxima pessoa' }).click();
  }
  await expect(page.getByText(/^3 de \d+ já entraram$/)).toBeVisible();
});

test('acha pelo nome e dá entrada', async ({ page }) => {
  await page.goto('./portaria');
  await page.getByLabel(/Procure pelo nome/).fill('lima');
  await page.getByRole('button', { name: 'Dar entrada' }).first().click();
  await expect(page.getByRole('dialog', { name: 'Pode entrar' })).toBeVisible();
});

test('reabre e funciona sem internet', async ({ page, context }) => {
  await page.goto('./portaria');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText('Sem internet. A leitura continua funcionando.')).toBeVisible();
  await page.getByRole('button', { name: /^Válido/ }).click();
  await expect(page.getByRole('dialog', { name: 'Pode entrar' })).toBeVisible();
});
