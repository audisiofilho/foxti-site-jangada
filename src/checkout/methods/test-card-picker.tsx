// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import {
  TEST_CARD_CODE,
  TEST_CARD_EXPIRY,
  TEST_CARD_HOLDER,
  type TestCard,
} from '../../payment/test-cards';
import { Field } from '../../ui/field';
import styles from './test-card-picker.module.css';

interface TestCardPickerProps {
  cards: readonly TestCard[];
  chosen: string | null;
  onChoose: (token: string) => void;
}

/** Ninguém digita cartão aqui: a escolha preenche campos que não aceitam escrita. */
export function TestCardPicker({ cards, chosen, onChoose }: TestCardPickerProps) {
  const card = cards.find(({ token }) => token === chosen) ?? cards[0];
  if (!card) return null;
  return (
    <>
      {cards.length > 1 && (
        <fieldset className={styles.cards}>
          <legend>Escolha um cartão de teste</legend>
          {cards.map(({ token, label, explains }) => (
            <label key={token} className={styles.card}>
              <input
                type="radio"
                name="test-card"
                checked={token === card.token}
                onChange={() => onChoose(token)}
              />
              <span>
                <strong>{label}</strong>
                <small>{explains}</small>
              </span>
            </label>
          ))}
        </fieldset>
      )}
      <div className={styles.fields}>
        <Field className={styles.wide} label="Número do cartão" value={card.number} readOnly />
        <Field className={styles.wide} label="Nome no cartão" value={TEST_CARD_HOLDER} readOnly />
        <Field label="Validade" value={TEST_CARD_EXPIRY} readOnly />
        <Field label="Código" value={TEST_CARD_CODE} readOnly />
        <p className={styles.note}>
          Os campos já vêm preenchidos e não aceitam escrita. Não use cartão de verdade em nenhuma
          demonstração.
        </p>
      </div>
    </>
  );
}
