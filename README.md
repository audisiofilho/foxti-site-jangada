# Noite da Jangada

Site de show com venda de ingressos, painel da produção e portaria com leitura de QR Code.

> Projeto de demonstração da [FoxTI](https://foxtisolucoes.vercel.app). O show, as pessoas e as vendas
> são inventados. **A cobrança de verdade não está ligada:** nada é cobrado, e nenhum código de Pix ou
> boleto daqui tem valor.

**[Abrir a demonstração](https://audisiofilho.github.io/foxti-site-jangada/)**

![Primeira tela, com jangadas ao pôr do sol e o botão de comprar ingresso](docs/imagens/abertura.webp)

## O problema

Quem faz festa no interior vende ingresso pelo WhatsApp: confere comprovante de Pix um por um, anota
nome no caderno e, na noite, não sabe se a imagem que a pessoa mostra é a dela ou a que já entrou.
Quem só recebe Pix ainda perde quem quer parcelar ou paga boleto. Aqui a venda, a conta do que sobra
e a entrada ficam no mesmo lugar.

## O que dá para fazer

**Comprar.** Pix, cartão de crédito em até 12 vezes, cartão de débito, boleto, Google Pay e Apple Pay.
Cada opção diz quanto fica e quando o ingresso sai antes de alguém escolher. Recusou ou venceu, a
pessoa troca de meio sem perder os dados nem a reserva.

![Escolha do meio, parcelas com juros, Pix e boleto sem valor](docs/imagens/pagamento.webp)

- Lote que vira sozinho, por data ou quando acaba, com o preço do próximo à vista.
- Meia-entrada com a cota de 40% e cupom que não acumula com ela.
- Lista de espera no setor esgotado.
- Ingresso para imprimir, pôr no calendário e mandar no WhatsApp.
- Passar o ingresso para outra pessoa, com QR Code novo, e desistir em até 7 dias.

**Entrar.** A câmera do celular lê o QR Code e a resposta toma a tela inteira. Sem câmera, há botões
com os casos prontos: válido, meia, repetido, cancelado, passado adiante e falso. Depois de aberta, a
página funciona sem internet.

![Ingresso com QR Code, leitor da portaria e resposta em tela cheia](docs/imagens/ingresso-e-portaria.webp)

**Acompanhar.** O painel mostra vendas por meio de pagamento, taxa, valor líquido e o que cai em cada
semana, além de boletos em aberto, participantes, lotes, cupons, cortesias e o registro de quem fez o
quê.

![Painel com vendido, taxas, líquido e vendas por dia](docs/imagens/painel.webp)

O botão **Relógio**, no alto, adianta o tempo: dá para ver a reserva vencer, o lote virar e o boleto
sumir perto do show.

## Como funciona por dentro

```mermaid
flowchart LR
  Telas[Telas em React] --> Bilheteria[Bilheteria<br>compra, painel, portaria]
  Bilheteria --> Dominio[Domínio<br>regras puras]
  Bilheteria --> Porta{{PaymentGateway}}
  Porta --> Simulado[Provedor simulado]
  Porta -.previsto.-> Servidor[Servidor da produção]
  Servidor -.-> Provedor[Provedor de pagamento]
  Bilheteria --> Assinatura[Assinatura do QR Code]
  Bilheteria --> Registros[(Registros no navegador)]
```

- **As contas ficam em um lugar só.** Parcela, juros, cupom, meia, taxa e líquido são funções puras em
  `src/domain`, em centavos inteiros. A tela pergunta, não calcula. Os testes provam que as partes
  somam o total.
- **A compra é uma máquina de estados.** Aguardando, em análise, paga, recusada, vencida e devolvida,
  com os caminhos escritos em uma tabela. Aviso repetido do provedor não paga duas vezes.
- **O boleto respeita o calendário do banco.** Vence em 3 dias úteis e some quando não daria tempo de
  compensar antes do show, contando feriado nacional, Carnaval e Corpus Christi.
- **O QR Code é assinado** com HMAC-SHA-256 e leva a versão do ingresso. Trocar o titular sobe a versão
  e derruba o código antigo. Na demonstração a chave está no navegador, então quem lê o código consegue
  assinar. **No ar, ela fica só no servidor.**
- **Ninguém digita cartão.** A pessoa escolhe um cartão de teste e os campos se preenchem, só para
  leitura. CPF e cartão não são gravados.
- **As vendas de exemplo passam pelas mesmas regras** e são geradas a partir de hoje. O show cai sempre
  em um sábado, uns 100 dias à frente.

O que não existe aqui, de propósito: banco de dados, login do painel, envio de e-mail e cobrança real.
O caminho para ligar está em [docs/ligar-o-pagamento.md](docs/ligar-o-pagamento.md). As regras e as leis
por trás delas estão em [docs/regras-da-venda.md](docs/regras-da-venda.md).

## Como rodar no computador

Precisa do [Node.js](https://nodejs.org) 22.13 ou mais novo. No Windows, use o PowerShell ou o terminal
do VS Code:

```
npm install
npm run dev
```

Abra o endereço que aparecer, que termina em `/foxti-site-jangada/`. A câmera só funciona em
`localhost` ou em endereço com `https`.

## Testes

```
npm run check
npm run test:navegador
```

O primeiro confere avisos, formatação, lint, tipos, regras e build. O segundo abre o Google Chrome,
compra com cada meio de pagamento, vê a venda no painel e passa na portaria. Ele também lê um ingresso
por uma câmera simulada, reabre a portaria sem internet e procura falhas de acessibilidade.

## Pastas

| Pasta             | O que tem                                                    |
| ----------------- | ------------------------------------------------------------ |
| `src/domain`      | Regras de negócio, sem tela e sem relógio escondido          |
| `src/box-office`  | A bilheteria: registros, compra, painel, portaria e exemplos |
| `src/payment`     | A porta do provedor de pagamento e o provedor simulado       |
| `src/ticket-code` | Assinatura do QR Code e sorteio dos códigos                  |
| `src/site`        | Página do show                                               |
| `src/checkout`    | Dados e pagamento                                            |
| `src/my-tickets`  | Meus ingressos                                               |
| `src/panel`       | Painel da produção                                           |
| `src/gate`        | Portaria                                                     |
| `src/demo`        | Faixa da demonstração e relógio                              |
| `tests/e2e`       | Testes no navegador                                          |
| `docs`            | Regras, glossário, pagamento de verdade e licenças de fora   |

## Direitos autorais

© 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Você pode ler o código e testar a
demonstração. Não pode copiar, publicar, vender nem apresentar como seu. Os termos estão em
[LICENSE](LICENSE). Quer um site assim para o seu evento? Fale pelo
[site da FoxTI](https://foxtisolucoes.vercel.app).
