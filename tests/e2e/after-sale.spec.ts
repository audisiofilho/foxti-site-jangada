// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { advanceClock, buyWithPix } from './support';

test('passa o ingresso: sai QR Code novo e o antigo é barrado', async ({ page }) => {
  await buyWithPix(page);
  await page.getByRole('button', { name: 'Passar para outra pessoa' }).click();
  await page.getByLabel('Nome completo de quem vai usar').fill('Bia Lima');
  await page.getByRole('button', { name: 'Passar o ingresso' }).click();
  await expect(page.getByRole('img', { name: 'QR Code de entrada de Bia Lima' })).toBeVisible();
  await page.getByRole('link', { name: 'Passar pela portaria' }).click();
  await page.getByRole('button', { name: /^Passado adiante/ }).click();
  await expect(page.getByRole('dialog', { name: 'QR Code antigo' })).toBeVisible();
});

test('desiste em até 7 dias, e o ingresso para de valer', async ({ page }) => {
  const code = await buyWithPix(page);
  await page.getByRole('button', { name: 'Desistir da compra' }).click();
  await page.getByRole('button', { name: 'Desistir e receber R$ 75,00' }).click();
  await expect(page.getByText('R$ 75,00 devolvidos')).toBeVisible();
  await expect(page.getByText('Cancelado: a compra foi devolvida')).toBeVisible();

  await page.goto('./meus-ingressos');
  await page.getByLabel('Código da compra').fill(code.toLowerCase());
  await page.getByRole('button', { name: 'Ver ingressos' }).click();
  await expect(page.getByRole('heading', { name: `Compra ${code}` })).toBeVisible();
});

test('depois de 7 dias não dá mais para desistir', async ({ page }) => {
  await buyWithPix(page);
  await advanceClock(page, 'Uma semana');
  await expect(page.getByText('O prazo de 7 dias para desistir já passou')).toBeVisible();
});

test('código errado diz como resolver', async ({ page }) => {
  await page.goto('./meus-ingressos?compra=XXXXXX');
  await expect(page.getByText('Nenhuma compra tem o código XXXXXX')).toBeVisible();
});

test('baixa o convite do calendário e mostra o texto antes do WhatsApp', async ({ page }) => {
  await buyWithPix(page);
  const [invite] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Pôr no calendário' }).click(),
  ]);
  expect(await readFile(await invite.path(), 'utf8')).toContain('SUMMARY:Noite da Jangada');
  await page.getByRole('button', { name: 'Mandar no WhatsApp' }).click();
  await expect(page.getByRole('link', { name: 'Abrir o WhatsApp' })).toHaveAttribute(
    'href',
    /^https:\/\/wa\.me\/\?text=Comprei/,
  );
});

test('setor esgotado oferece a lista de espera, que chega ao painel', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Entrar na lista de espera' }).click();
  await page.getByLabel('Nome completo').fill('Nina Sales');
  await page.getByLabel('E-mail').fill('nina@exemplo.com');
  await page.getByRole('button', { name: 'Entrar na lista de espera' }).click();
  await expect(page.getByText('Você está na lista')).toBeVisible();
  await page.getByRole('link', { name: 'Painel' }).click();
  await page.getByRole('tab', { name: 'Lotes' }).click();
  await expect(page.getByText('nina@exemplo.com')).toBeVisible();
});
