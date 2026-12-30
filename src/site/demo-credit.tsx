// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import styles from './demo-credit.module.css';

/** O crédito que toda tela da demonstração leva no fim. */
export function DemoCredit() {
  return (
    <div className={styles.credit}>
      <img src={`${import.meta.env.BASE_URL}foxti.svg`} alt="" width="32" height="32" />
      <p>
        Projeto de demonstração da <a href="https://foxtisolucoes.vercel.app">FoxTI</a>. O show, as
        pessoas e as vendas são inventados.
        <br />© 2026 FoxTI. Todos os direitos reservados.
      </p>
    </div>
  );
}
