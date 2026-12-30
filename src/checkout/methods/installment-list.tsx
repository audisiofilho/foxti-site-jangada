// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import { INSTALLMENT_POLICY, type InstallmentOption } from '../../domain/installments';
import { money } from '../../text/format';
import { Button } from '../../ui/button';
import styles from './installment-list.module.css';

interface InstallmentListProps {
  options: readonly InstallmentOption[];
  chosen: number;
  onChoose: (count: number) => void;
}

export function InstallmentList({ options, chosen, onChoose }: InstallmentListProps) {
  const { interestFree, smallestInstallment, maximum } = INSTALLMENT_POLICY;
  const [showsAll, setShowsAll] = useState(chosen > interestFree);
  const withInterest = options.filter(({ interest }) => interest > 0);
  const visible = showsAll ? options : options.filter(({ interest }) => interest === 0);
  const longest = options.at(-1)?.count ?? 1;

  return (
    <fieldset className={styles.list}>
      <legend>Em quantas vezes</legend>
      {visible.map((option) => (
        <label key={option.count} className={styles.row}>
          <input
            type="radio"
            name="installments"
            checked={option.count === chosen}
            onChange={() => onChoose(option.count)}
          />
          <span className={styles.each}>
            {option.count === 1 ? 'À vista' : `${option.count}x de ${money(option.each)}`}
            {option.first !== option.each && <small>A primeira é de {money(option.first)}</small>}
          </span>
          <span className={styles.total}>
            {money(option.total)}
            <small>
              {option.interest > 0 ? `${money(option.interest)} de juros` : 'Sem juros'}
            </small>
          </span>
        </label>
      ))}
      {!showsAll && withInterest.length > 0 && (
        <Button tone="text" onClick={() => setShowsAll(true)}>
          Ver de {interestFree + 1} a {longest} vezes, com juros
        </Button>
      )}
      {showsAll && longest < maximum && (
        <p className={styles.note}>
          Para em {longest} vezes porque a menor parcela é de {money(smallestInstallment)}.
        </p>
      )}
    </fieldset>
  );
}
