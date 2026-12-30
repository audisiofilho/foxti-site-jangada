// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { EVENT } from '../../domain/event';
import styles from './practical-info.module.css';

const FACTS = [
  { term: 'Endereço', text: EVENT.address },
  { term: 'Classificação', text: '18 anos. De 16 a 17, com responsável.' },
  { term: 'Na entrada', text: 'Ingresso no celular ou impresso e documento com foto.' },
];

const QUESTIONS = [
  {
    question: 'Quando recebo o ingresso?',
    answer:
      'Com Pix, cartão aprovado e carteira do celular, ele aparece na tela na mesma hora. Com boleto, em até 2 dias úteis depois do pagamento, que é o tempo do banco.',
  },
  {
    question: 'Quem paga meia-entrada?',
    answer:
      'Estudantes, pessoas com deficiência e acompanhante, jovens de 15 a 29 anos de baixa renda e pessoas com 60 anos ou mais. O documento é conferido na entrada.',
  },
  {
    question: 'Posso passar o ingresso para outra pessoa?',
    answer:
      'Pode, em Meus ingressos. Sai um QR Code novo no nome dela, e o antigo para de funcionar.',
  },
  {
    question: 'Posso desistir da compra?',
    answer:
      'Sim, em até 7 dias depois do pagamento, em Meus ingressos. O dinheiro volta pelo mesmo caminho em que saiu.',
  },
];

export function PracticalInfo() {
  return (
    <div className={styles.info}>
      <section aria-labelledby="arrival-title">
        <h2 id="arrival-title">Como chegar</h2>
        <dl className={styles.facts}>
          {FACTS.map(({ term, text }) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="questions-title">
        <h2 id="questions-title">Dúvidas</h2>
        <div className={styles.questions}>
          {QUESTIONS.map(({ question, answer }, index) => (
            <details key={question} open={index === 0}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
