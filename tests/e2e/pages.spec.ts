// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import pages from '../../src/pages.json' with { type: 'json' };
import { buyWithPix, chooseMethod, goToPayment, watchPage } from './support';

const WIDTHS = [360, 390, 430, 768, 1280, 1440];

async function expectAccessible(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const serious = violations.filter(({ impact }) => impact === 'serious' || impact === 'critical');
  expect(serious.map(({ id, nodes }) => `${id}: ${nodes[0]?.html ?? ''}`)).toEqual([]);
}

async function expectNoSideScroll(page: Page): Promise<void> {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    const content = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(content, `largura ${width}`).toBeLessThanOrEqual(width);
  }
}

for (const { path, title } of pages) {
  test(`${path} abre direto pelo endereço, cabe na tela e é acessível`, async ({ page }) => {
    const watcher = watchPage(page);
    const response = await page.goto(`.${path}`);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(title);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectAccessible(page);
    await expectNoSideScroll(page);
    watcher.expectClean();
  });
}

test('telas com compra em andamento também cabem e são acessíveis', async ({ page }) => {
  await goToPayment(page, ['Pista, inteira', 'Área do Mar, meia']);
  await chooseMethod(page, 'Cartão de crédito');
  await page.getByRole('button', { name: /^Ver de 4/ }).click();
  await expectAccessible(page);
  await expectNoSideScroll(page);
  await chooseMethod(page, 'Boleto');
  await page.getByRole('button', { name: 'Usar um CPF de exemplo' }).click();
  await page.getByRole('button', { name: /^Gerar boleto/ }).click();
  await expect(page.getByRole('heading', { name: 'Boleto gerado' })).toBeVisible();
  await expectAccessible(page);
  await expectNoSideScroll(page);
});

test('ingresso, abas do painel e resposta da portaria são acessíveis', async ({ page }) => {
  const code = await buyWithPix(page);
  await expectAccessible(page);
  await expectNoSideScroll(page);
  await page.goto(`./painel?compra=${code}`);
  for (const tab of await page.getByRole('tab').all()) {
    await tab.click();
    await expectAccessible(page);
    await expectNoSideScroll(page);
  }
  await page.goto('./portaria');
  for (const name of [/^Meia-entrada/, /^Falso/]) {
    await page.getByRole('button', { name }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Próxima pessoa' }).click();
  }
});

test('endereço que não existe mostra o caminho de volta', async ({ page }) => {
  await page.goto('./nada-aqui');
  await expect(page.getByRole('heading', { name: 'Esta página não existe' })).toBeVisible();
});
