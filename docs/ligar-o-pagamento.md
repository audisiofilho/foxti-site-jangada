# Ligar o pagamento de verdade

A demonstração usa um provedor simulado. Este projeto **não traz** integração com provedor real, porque
não daria para testar aqui. Este é o plano para quem for ligar.

## O que muda de lugar

```mermaid
sequenceDiagram
  participant P as Pessoa
  participant S as Site
  participant V as Servidor
  participant G as Provedor
  P->>S: escolhe ingressos e meio
  S->>V: carrinho, cupom e meio
  V->>V: refaz preço, cupom, cota e parcela
  V->>G: cria a cobrança
  G-->>V: código do Pix, boleto ou resposta do cartão
  V-->>S: o que mostrar
  G->>V: aviso assinado de que o dinheiro caiu
  V->>V: confere a assinatura e emite o ingresso
  V-->>P: ingresso por e-mail
```

1. **O preço é do servidor.** O site manda só o carrinho. O servidor roda as mesmas funções de
   `src/domain` (`quoteCart`, `planPayment`) e ignora qualquer valor que venha do navegador.
2. **O número do cartão nunca passa pelo site.** Troque `TestCardPicker` pelos campos do próprio
   provedor, que abrem dentro da página e devolvem um código de uso único. É esse código que vai em
   `ChargeRequest.cardToken`. Assim o número não entra no seu código, no seu registro nem no seu banco.
3. **Quem confirma é o aviso do provedor, no servidor.** Voltar para a página não prova pagamento. Confira
   a assinatura do aviso, o valor e o número da cobrança. O provedor repete avisos: `applyOutcome` já
   ignora repetido, e no banco vale um índice único pelo número do aviso.
4. **Toda criação de cobrança leva uma chave de repetição**, como o código da compra com o número da
   tentativa. Se a internet cair no meio, tentar de novo não cobra duas vezes.
5. **A chave do QR Code sai do navegador.** O servidor assina o ingresso. A portaria recebe a lista de
   ingressos do dia ou confere no servidor.

## O que escrever

- `src/payment/`: uma classe que cumpre `PaymentGateway` e fala com o seu servidor. As telas não mudam.
- Um servidor com quatro caminhos: criar compra, criar cobrança, receber aviso e devolver.
- Um banco com compras, ingressos, avisos recebidos e registro de ações. A reserva precisa de trava, para
  duas pessoas não levarem o último lugar.
- Login com segundo código para o painel. A portaria entra com acesso só dela.
- Uma tarefa que vence as reservas (`expireIfDue`) e, uma vez por dia, compara as compras com o extrato do
  provedor.

## Casos para decidir antes

- **Pix ou boleto pago depois do prazo:** devolver na hora ou honrar, se ainda houver lugar.
- **Contestação no cartão:** o ingresso para de valer e a produção recebe um aviso.
- **Taxa na devolução:** alguns provedores não devolvem a taxa. Leia o contrato e ajuste `feeOf`.

## Antes de abrir a venda

- [ ] Uma compra de valor baixo em cada meio, com devolução em cada um.
- [ ] Aviso repetido, atrasado e com assinatura errada.
- [ ] Taxas, juros e prazos de `payment-methods.ts` e `installments.ts` iguais aos do contrato.
- [ ] Nenhuma chave no código. Todas em variáveis do servidor.
- [ ] Trocar o provedor simulado, os cartões de teste, os botões "Faça o papel do banco" e a faixa da
      demonstração.
