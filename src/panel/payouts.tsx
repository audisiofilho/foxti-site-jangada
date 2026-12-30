// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useNow, useRecords } from '../app/box-office-context';
import { payoutPlan } from '../domain/report';
import { dayMonth, money, plural } from '../text/format';
import { Figures } from './figures';
import styles from './payouts.module.css';
import { Section } from './section';

const RULES = [
  { method: 'Pix', when: 'no mesmo dia' },
  { method: 'Débito e boleto', when: 'no dia útil seguinte à confirmação' },
  { method: 'Crédito, Google Pay e Apple Pay', when: 'em 30 dias, inteiro, mesmo parcelado' },
];

export function Payouts() {
  const { orders } = useRecords();
  const plan = payoutPlan(orders, useNow());
  const highest = Math.max(1, ...plan.weeks.map(({ net }) => net));
  return (
    <>
      <Figures
        figures={[
          { term: 'Já caiu na conta', value: money(plan.received) },
          { term: 'Ainda vai cair', value: money(plan.upcoming) },
        ]}
      />
      <Section title="O que cai em cada semana" note="Valores líquidos, já sem a taxa.">
        {plan.weeks.length === 0 ? (
          <p>Tudo o que foi vendido até hoje já caiu na conta.</p>
        ) : (
          <ol className={styles.weeks}>
            {plan.weeks.map(({ from, to, net, orders: count }) => (
              <li key={from}>
                <span>
                  {dayMonth(from)} a {dayMonth(to)}
                </span>
                <span className={styles.track} aria-hidden="true">
                  <span style={{ width: `${(net / highest) * 100}%` }} />
                </span>
                <strong>{money(net)}</strong>
                <small>{plural(count, 'compra', 'compras')}</small>
              </li>
            ))}
          </ol>
        )}
      </Section>
      <Section
        title="Quando cada meio cai"
        note="Prazos de exemplo. O provedor pode adiantar o crédito e cobrar por isso."
      >
        <dl className={styles.rules}>
          {RULES.map(({ method, when }) => (
            <div key={method}>
              <dt>{method}</dt>
              <dd>Cai {when}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  );
}
