// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { chooseTickets } from './support';

test('emite cortesia, acha pelo nome e baixa a lista sem fórmula escondida', async ({ page }) => {
  await page.goto('./painel');
  await page.getByRole('tab', { name: 'Participantes' }).click();
  await page.getByRole('button', { name: 'Emitir cortesia' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nome completo do convidado').fill('=1+1 Convidado');
  await dialog.getByLabel('E-mail do convidado').fill('convidado@exemplo.com');
  await dialog.getByRole('button', { name: 'Emitir cortesia' }).click();
  await expect(dialog).toContainText('1 ingresso para');
  await dialog.getByRole('button', { name: 'Fechar' }).click();

  await page.getByLabel('Procurar').fill('convidado');
  await expect(page.getByText('1 ingresso', { exact: true })).toBeVisible();
  const [list] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Baixar a lista em CSV' }).click(),
  ]);
  const csv = await readFile(await list.path(), 'utf8');
  expect(csv).toContain(";'=1+1 Convidado;Pista;cortesia;");
  await page.getByRole('tab', { name: 'Registro' }).click();
  await expect(page.getByText('Emitiu 1 cortesia(s)')).toBeVisible();
});

test('cupom criado no painel vale no site', async ({ page, isMobile }) => {
  await page.goto('./painel');
  await page.getByRole('tab', { name: 'Cupons' }).click();
  await page.getByLabel('Código').fill('forro20');
  await page.getByLabel('Desconto, em %').fill('20');
  await page.getByRole('button', { name: 'Criar cupom' }).click();
  await expect(page.getByText('Cupom FORRO20 criado')).toBeVisible();

  await chooseTickets(page, ['Área do Mar, inteira']);
  if (isMobile) await page.locator('summary').first().click();
  await page.getByLabel('Cupom de desconto').locator('visible=true').fill('FORRO20');
  await page.getByRole('button', { name: 'Aplicar' }).locator('visible=true').click();
  await expect(page.getByText('−R$ 24,00').locator('visible=true')).toBeVisible();
});

test('setor pausado no painel some da venda', async ({ page }) => {
  await page.goto('./painel');
  await page.getByRole('tab', { name: 'Lotes' }).click();
  await page.getByRole('button', { name: 'Pausar a venda' }).first().click();
  await page.getByRole('link', { name: 'Site', exact: true }).click();
  await expect(page.getByText('A produção pausou a venda deste setor')).toBeVisible();
});
