# Glossário

O termo do negócio e o nome no código.

| Termo                    | No código                     | O que é                                                |
| ------------------------ | ----------------------------- | ------------------------------------------------------ |
| Bilheteria               | `BoxOffice`                   | Junta registros, compra, painel e portaria             |
| Livro de registros       | `Ledger`, `Records`           | Tudo o que a bilheteria guarda                         |
| Balcão                   | `CheckoutDesk`, `GateDesk`…   | Cada parte que muda os registros                       |
| Setor                    | `Sector`                      | Pista, Área do Mar, Deck da Duna                       |
| Lote                     | `Lot`                         | Preço que vale até uma data ou quantidade              |
| Oferta                   | `SectorOffer`                 | O que um setor vende agora                             |
| Inteira, meia            | `TicketKind`: `full`, `half`  | Tipo do ingresso                                       |
| Cota de meia             | `halfQuota`                   | 40% da capacidade do setor                             |
| Cupom                    | `Coupon`                      | Desconto sobre a inteira                               |
| Carrinho                 | `Cart`                        | Quantos ingressos de cada tipo                         |
| Orçamento da compra      | `Quote`                       | Preço, desconto e total do carrinho                    |
| Compra                   | `Order`                       | Um ou mais ingressos pagos juntos                      |
| Reserva                  | `holdUntil`                   | Até quando os lugares ficam guardados                  |
| Meio de pagamento        | `MethodId`                    | Pix, crédito, débito, boleto e carteiras               |
| Parcela                  | `InstallmentOption`           | Número de vezes, valor, total e juros                  |
| Cobrança                 | `Charge`                      | O pedido de pagamento no provedor                      |
| Aviso do provedor        | `ChargeNotice`                | A resposta que chega depois                            |
| Aguardando               | `awaiting`                    | Falta pagar                                            |
| Em análise               | `in-review`                   | O banco ainda não respondeu                            |
| Paga, recusada, vencida  | `paid`, `declined`, `expired` | Estados da compra                                      |
| Devolvida                | `refunded`                    | O dinheiro voltou e o ingresso parou de valer          |
| Taxa, líquido            | `feeOf`, `netOf`              | O que o provedor cobra e o que sobra                   |
| Dia em que cai           | `payoutDay`                   | Quando o líquido chega na conta                        |
| Ingresso, titular        | `Ticket`, `holder`            | A entrada e quem vai usar                              |
| Passar para outra pessoa | `transferTicket`              | Troca o titular e sobe a versão                        |
| Cortesia                 | `courtesy`                    | Convite da produção, sem cobrança                      |
| Participante             | `Participant`                 | Uma linha por ingresso na lista                        |
| Resposta da portaria     | `GateVerdict`                 | Entra, repetido, cancelado, antigo, falta pagar, falso |
| Lista de espera          | `waitlist`                    | Quem quer vaga em setor esgotado                       |
