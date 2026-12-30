# Noite da Jangada

Site de show com venda de ingressos, painel e portaria. Demonstração da FoxTI. React, Vite e TypeScript.

## Comandos

- `npm run dev`: abre o site em `/foxti-site-jangada/`.
- `npm run check`: avisos, formatação, lint, tipos, testes e build. Rode antes de terminar.
- `npm run test:navegador`: fluxos no Chrome. Rode quando mexer em tela.
- `npm run format` e `npm run avisos`: consertam a formatação e o aviso de direitos autorais.

## Regras

- Regra de negócio é função pura em `src/domain`, sem importar nada de fora dali. O relógio e os dados
  chegam por parâmetro. Dinheiro é inteiro, em centavos. As telas não calculam.
- As telas falam com a bilheteria (`src/box-office/box-office.ts`) pelos balcões: `checkout`,
  `afterSale`, `producer` e `gate`. Só o `Ledger` muda os registros.
- Provedor de pagamento entra por `PaymentGateway`. Nada de campo onde alguém possa digitar cartão, e
  nada de cartão, CPF ou telefone nos registros.
- Pix e boleto de demonstração trazem "SEM VALOR" no próprio código e fogem do formato do banco.
- Juros, taxas e prazos têm um lugar só: `installments.ts` e `payment-methods.ts`.
- Mudou o formato de `Records`? Suba `RECORDS_VERSION`.
- Código em inglês; telas, comentários, testes, documentação e commits em português. Termo novo entra
  em `docs/glossario.md`.
- Texto de tela: frase curta, sem emoji, sem travessão. Botão diz o que acontece.
- Cores e medidas vêm de `src/styles/tokens.css`. A marca da FoxTI só aparece no rodapé.
- Rota nova entra em `src/app/app.tsx` e em `src/pages.json`, que gera a página estática.
- Nada de pessoa, telefone ou marca reais. Nenhum pedido a servidor de fora.

## Antes de terminar

Compre com um meio de pagamento, veja a venda no painel e passe na portaria, em 390 e em 1280 px, sem
rolagem para o lado e sem erro no console.
