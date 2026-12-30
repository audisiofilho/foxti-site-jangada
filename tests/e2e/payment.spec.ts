// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { expect, test, type Page } from '@playwright/test';
import {
  advanceClock,
  chooseMethod,
  fillDetails,
  chooseTickets,
  goToPayment,
  watchPage,
} from './support';

interface MethodCase {
  method: string;
  pay: (page: Page) => Promise<void>;
  /** Preço de duas entradas no 2º lote, 75 + 37,50, menos a taxa do meio. */
  net: string;
}

const press = (page: Page, name: string | RegExp) => page.getByRole('button', { name }).click();

const METHODS: MethodCase[] = [
  {
    method: 'Pix',
    net: 'R$ 111,39',
    pay: async (page) => {
      await press(page, 'Gerar Pix de R$ 112,50');
      await expect(page.getByText('SEM VALOR. DEMONSTRACAO')).toBeVisible();
      await press(page, 'Confirmar o Pix');
    },
  },
  {
    method: 'Cartão de crédito',
    net: 'R$ 106,44',
    pay: async (page) => {
      await press(page, 'Ver de 4 a 12 vezes, com juros');
      await page.getByRole('radio', { name: /^12x de R\$ 10,63/ }).check();
      await press(page, 'Pagar R$ 127,56 em 12 vezes');
    },
  },
  {
    method: 'Cartão de débito',
    net: 'R$ 110,26',
    pay: async (page) => {
      await press(page, 'Pagar R$ 112,50 no débito');
      await press(page, 'Confirmar R$ 112,50');
    },
  },
  {
    method: 'Boleto',
    net: 'R$ 109,01',
    pay: async (page) => {
      await press(page, 'Gerar boleto de R$ 112,50');
      await expect(page.getByText('Confira os 11 números do CPF')).toBeVisible();
      await press(page, 'Usar um CPF de exemplo');
      await press(page, 'Gerar boleto de R$ 112,50');
      await expect(page.getByText(/SEM\.VALOR/)).toBeVisible();
      await press(page, 'Pagar e compensar o boleto');
    },
  },
  {
    method: 'Google Pay',
    net: 'R$ 108,01',
    pay: async (page) => {
      await press(page, 'Continuar com Google Pay');
      await press(page, 'Confirmar R$ 112,50');
    },
  },
  {
    method: 'Apple Pay',
    net: 'R$ 108,01',
    pay: async (page) => {
      await press(page, 'Continuar com Apple Pay');
      await press(page, 'Confirmar R$ 112,50');
    },
  },
];

for (const { method, pay, net } of METHODS) {
  test(`compra com ${method}, vê a venda no painel e passa na portaria`, async ({ page }) => {
    const watcher = watchPage(page);
    await goToPayment(page, ['Pista, inteira', 'Pista, meia']);
    await chooseMethod(page, method);
    await pay(page);

    await expect(page.getByRole('heading', { name: 'Ingresso na mão' })).toBeVisible();
    await expect(page.getByRole('img', { name: /QR Code de entrada/ })).toHaveCount(2);

    await page.getByRole('link', { name: 'Ver a venda no painel' }).click();
    const sale = page.getByRole('region', { name: 'A sua compra chegou aqui' });
    await expect(sale).toContainText(net.replace(' ', '\u00a0'));

    await sale.getByRole('link', { name: 'Passar pela portaria' }).click();
    await page.getByRole('button', { name: /^Caio Duarte/ }).click();
    const answer = page.getByRole('dialog', { name: 'Pode entrar' });
    await expect(answer).toContainText('peça o documento');
    await answer.getByRole('button', { name: 'Próxima pessoa' }).click();
    await page.getByRole('button', { name: /^Caio Duarte/ }).click();
    await expect(page.getByRole('dialog', { name: 'Já entrou' })).toBeVisible();
    watcher.expectClean();
  });
}

test('cartão recusado explica o motivo e deixa trocar sem perder nada', async ({ page }) => {
  await goToPayment(page);
  await chooseMethod(page, 'Cartão de crédito');
  await page.getByRole('radio', { name: /Recusa por falta de limite/ }).check();
  await press(page, 'Pagar R$ 75,00');
  await expect(page.getByRole('alert')).toContainText('recusado por falta de limite');
  await chooseMethod(page, 'Pix');
  await press(page, 'Gerar Pix');
  await expect(page.getByText('Vence em')).toBeVisible();
});

test('cartão em análise espera a resposta do banco', async ({ page }) => {
  await goToPayment(page);
  await chooseMethod(page, 'Cartão de crédito');
  await page.getByRole('radio', { name: /Fica em análise/ }).check();
  await press(page, 'Pagar R$ 75,00');
  await expect(page.getByRole('heading', { name: 'O banco está analisando' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pagar de outro jeito' })).toHaveCount(0);
  await press(page, 'Recusar o cartão');
  await expect(page.getByRole('alert')).toContainText('não aprovou depois da análise');
});

test('campos do cartão não aceitam escrita e nada de cartão ou CPF fica gravado', async ({
  page,
}) => {
  await goToPayment(page);
  await chooseMethod(page, 'Cartão de crédito');
  await expect(page.getByLabel('Número do cartão')).not.toBeEditable();
  await press(page, 'Pagar R$ 75,00');
  await expect(page.getByRole('heading', { name: 'Ingresso na mão' })).toBeVisible();
  const saved = await page.evaluate(() => JSON.stringify(localStorage));
  expect(saved).not.toMatch(/0000 0000|cartao|111\.?444/i);
});

test('Pix vencido solta os lugares e a compra volta com os mesmos dados', async ({ page }) => {
  await goToPayment(page);
  await chooseMethod(page, 'Pix');
  await press(page, 'Gerar Pix');
  await advanceClock(page, 'Meia hora');
  await expect(page.getByText('O tempo da reserva acabou')).toBeVisible();
  await press(page, 'Guardar os lugares de novo');
  await expect(page.getByRole('radio', { name: /Pix/ })).toBeEnabled();
});

test('perto do show o boleto some e a tela diz por quê', async ({ page }) => {
  await page.goto('./');
  await advanceClock(page, '3 dias antes do show');
  await goToPayment(page);
  await expect(page.getByRole('radio', { name: /Boleto/ })).toBeDisabled();
  await expect(page.getByText(/o show está perto/)).toBeVisible();
});

test('na noite do show a venda fecha', async ({ page }) => {
  await page.goto('./');
  await advanceClock(page, 'A noite do show');
  await expect(page.getByText('O show já começou e a venda pela internet fechou')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continuar para os dados' })).toHaveCount(0);
});

test('cupom desconta a inteira e não acumula com a meia', async ({ page, isMobile }) => {
  await chooseTickets(page, ['Pista, inteira', 'Pista, meia']);
  if (isMobile) await page.locator('summary').first().click();
  const bill = page.getByRole('complementary');
  await bill.getByLabel('Cupom de desconto').locator('visible=true').fill('jangada10');
  await bill.getByRole('button', { name: 'Aplicar' }).locator('visible=true').click();
  await expect(bill.getByText('−R$ 7,50').locator('visible=true')).toBeVisible();
  await fillDetails(page);
  await chooseMethod(page, 'Pix');
  await expect(page.getByRole('button', { name: 'Gerar Pix de R$ 105,00' })).toBeVisible();
});
