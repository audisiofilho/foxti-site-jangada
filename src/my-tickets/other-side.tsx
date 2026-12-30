// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Order } from '../domain/order';
import { ButtonLink } from '../ui/button';
import styles from './other-side.module.css';

/** O convite para conhecer a outra metade da demonstração com a compra que a pessoa acabou de fazer. */
export function OtherSide({ order }: { order: Order }) {
  return (
    <section className={`${styles.side ?? ''} no-print`} aria-labelledby="other-side">
      <h2 id="other-side">Agora veja o outro lado</h2>
      <p>A sua compra já está no painel da produção, e o QR Code já funciona na portaria.</p>
      <div className={styles.links}>
        <ButtonLink href={`/portaria?compra=${order.code}`} tone="sun">
          Passar pela portaria
        </ButtonLink>
        <ButtonLink href={`/painel?compra=${order.code}`} tone="quiet">
          Ver a venda no painel
        </ButtonLink>
      </div>
    </section>
  );
}
