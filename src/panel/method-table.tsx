// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { MethodSales, SalesTotals } from '../domain/report';
import { money, percentText } from '../text/format';
import { METHOD_NAMES } from '../text/method-texts';
import styles from './method-table.module.css';

interface MethodTableProps {
  rows: readonly MethodSales[];
  totals: SalesTotals;
}

export function MethodTable({ rows, totals }: MethodTableProps) {
  const highest = Math.max(1, ...rows.map(({ gross }) => gross));
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Meio</th>
          <th scope="col">Vendido</th>
          <th scope="col">Taxa</th>
          <th scope="col">Líquido</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ method, gross, fee, net }) => (
          <tr key={method}>
            <th scope="row">
              <span>
                {METHOD_NAMES[method]} <small>{percentText(gross, totals.gross)}</small>
              </span>
              <span className={styles.track}>
                <span className={styles.bar} style={{ width: `${(gross / highest) * 100}%` }} />
              </span>
            </th>
            <td data-label="Vendido">{money(gross)}</td>
            <td data-label="Taxa">{money(fee)}</td>
            <td data-label="Líquido">{money(net)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">Total</th>
          <td data-label="Vendido">{money(totals.gross)}</td>
          <td data-label="Taxa">{money(totals.fee)}</td>
          <td data-label="Líquido">{money(totals.net)}</td>
        </tr>
      </tfoot>
    </table>
  );
}
