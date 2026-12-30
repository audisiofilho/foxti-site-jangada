// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import styles from './half-price-rules.module.css';

const LAW_URL = 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/lei/L12933.htm';

export function HalfPriceRules() {
  return (
    <details className={styles.rules}>
      <summary>Quem paga meia-entrada</summary>
      <div className={styles.content}>
        <ul>
          <li>Estudante, com a carteira de identificação estudantil</li>
          <li>Pessoa com deficiência e, quando precisa, o acompanhante</li>
          <li>Jovem de 15 a 29 anos de baixa renda, com a ID Jovem</li>
          <li>Pessoa com 60 anos ou mais, com documento de identidade</li>
        </ul>
        <p>
          O documento é conferido na entrada. A{' '}
          <a href={LAW_URL} target="_blank" rel="noreferrer">
            Lei 12.933 de 2013
          </a>{' '}
          garante a meia em 40% dos ingressos, e ela não acumula com cupom.
        </p>
      </div>
    </details>
  );
}
