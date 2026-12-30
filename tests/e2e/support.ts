// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { expect, type Page } from '@playwright/test';

/** Falha se a página reclamar no console ou pedir algo a outro servidor. */
export function watchPage(page: Page): { expectClean: () => void } {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && url.hostname !== 'localhost') problems.push(url.href);
  });
  return { expectClean: () => expect(problems).toEqual([]) };
}

export async function chooseTickets(page: Page, tickets: readonly string[]): Promise<void> {
  await page.goto('./');
  for (const ticket of tickets) {
    await page.getByRole('button', { name: `Pôr mais um: ${ticket}` }).click();
  }
  await page.getByRole('button', { name: 'Continuar para os dados' }).click();
}

export async function fillDetails(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Preencher com dados de exemplo' }).click();
  await page.getByRole('button', { name: 'Ir para o pagamento' }).click();
}

export async function goToPayment(page: Page, tickets = ['Pista, inteira']): Promise<void> {
  await chooseTickets(page, tickets);
  await fillDetails(page);
}

export async function chooseMethod(page: Page, name: string): Promise<void> {
  await page.getByRole('radio', { name, exact: false }).first().check();
}

/** Compra com Pix e devolve o código da compra. */
export async function buyWithPix(page: Page, tickets?: string[]): Promise<string> {
  await goToPayment(page, tickets);
  await chooseMethod(page, 'Pix');
  await page.getByRole('button', { name: 'Gerar Pix' }).click();
  await page.getByRole('button', { name: 'Confirmar o Pix' }).click();
  await expect(page.getByRole('heading', { name: 'Ingresso na mão' })).toBeVisible();
  return new URL(page.url()).searchParams.get('compra') ?? '';
}

export async function advanceClock(page: Page, jump: string): Promise<void> {
  await page.getByRole('button', { name: /Relógio|Hoje é/ }).click();
  await page.getByRole('button', { name: jump }).click();
}
