// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { ReactNode } from 'react';
import { useBank } from '../app/box-office-context';
import type { ChargeOutcome, Order } from '../domain/order';
import { Button } from '../ui/button';
import styles from './bank-role.module.css';

interface BankRoleProps {
  order: Order;
  children: ReactNode;
  answers: { label: string; outcome: ChargeOutcome }[];
}

/** O que o banco faria sozinho. Na demonstração, quem está testando responde por ele. */
export function BankRole({ order, children, answers }: BankRoleProps) {
  const bank = useBank();
  const chargeId = order.payment?.chargeId;
  if (!chargeId) return null;
  return (
    <section className={`${styles.role ?? ''} no-print`} aria-labelledby="bank-role">
      <h2 id="bank-role">Faça o papel do banco</h2>
      <p>{children}</p>
      <div className={styles.answers}>
        {answers.map(({ label, outcome }, index) => (
          <Button
            key={label}
            tone={index === 0 ? 'sun' : 'quiet'}
            onClick={() => bank.simulate(chargeId, outcome)}
          >
            {label}
          </Button>
        ))}
      </div>
    </section>
  );
}
