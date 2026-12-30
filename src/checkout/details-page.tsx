// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState, type SyntheticEvent } from 'react';
import { useLocation } from 'wouter';
import { useBoxOffice, useNow, useRecords } from '../app/box-office-context';
import { SECTOR_NAMES } from '../domain/lots';
import { isEmail, isFullName } from '../domain/person';
import { countInCart, type Quote } from '../domain/quote';
import { messageFor } from '../text/rule-messages';
import { KIND_NAMES } from '../text/ticket-texts';
import { Button, ButtonLink } from '../ui/button';
import { CheckField, Field } from '../ui/field';
import { Notice } from '../ui/notice';
import { CheckoutLayout } from './checkout-layout';
import { CouponField } from './coupon-field';
import styles from './details-page.module.css';
import { OrderSummary } from './order-summary';

const TITLE = 'Quem vai entrar';
const SAMPLE_NAMES = [
  'Marina Duarte',
  'Caio Duarte',
  'Bia Lima',
  'Téo Rocha',
  'Nina Sales',
  'Rui Viana',
];

export default function DetailsPage() {
  const { checkout } = useBoxOffice();
  const { cart } = useRecords();
  useNow();

  if (countInCart(cart) === 0) {
    return (
      <CheckoutLayout step={1} title={TITLE}>
        <p>Você ainda não escolheu nenhum ingresso.</p>
        <ButtonLink href="/#ingressos">Escolher ingressos</ButtonLink>
      </CheckoutLayout>
    );
  }

  let quote: Quote;
  try {
    quote = checkout.quote();
  } catch (error) {
    return (
      <CheckoutLayout step={1} title={TITLE}>
        <Notice tone="bad" title={messageFor(error)} />
        <ButtonLink href="/#ingressos">Voltar aos ingressos</ButtonLink>
      </CheckoutLayout>
    );
  }
  return <DetailsForm quote={quote} />;
}

interface Answers {
  name: string;
  email: string;
  holders: string[];
  accepted: boolean;
}

function errorsOf({ name, email, holders, accepted }: Answers) {
  return {
    name: isFullName(name) ? null : 'Escreva nome e sobrenome',
    email: isEmail(email) ? null : 'Escreva um e-mail completo, como ana@exemplo.com',
    holders: holders.map((holder) =>
      isFullName(holder) ? null : 'Escreva nome e sobrenome de quem vai usar este ingresso',
    ),
    accepted: accepted ? null : 'Marque para continuar',
  };
}

function DetailsForm({ quote }: { quote: Quote }) {
  const { checkout } = useBoxOffice();
  const { couponCode } = useRecords();
  const [, navigate] = useLocation();
  const [answers, setAnswers] = useState<Answers>({
    name: '',
    email: '',
    holders: quote.tickets.map(() => ''),
    accepted: false,
  });
  const [showsErrors, setShowsErrors] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const errors = errorsOf(answers);
  const change = (changes: Partial<Answers>) => setAnswers({ ...answers, ...changes });

  /** Quase sempre quem compra vai junto: o primeiro ingresso acompanha o nome até alguém mudar. */
  const changeName = (name: string) => {
    const [first = '', ...others] = answers.holders;
    change({ name, holders: [first === answers.name ? name : first, ...others] });
  };

  const submit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const hasErrors =
      errors.name !== null ||
      errors.email !== null ||
      errors.accepted !== null ||
      errors.holders.some((error) => error !== null);
    if (hasErrors) {
      setShowsErrors(true);
      const form = event.currentTarget;
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid]')?.focus());
      return;
    }
    try {
      const buyer = { name: answers.name.trim(), email: answers.email.trim() };
      checkout.placeOrder(
        buyer,
        answers.holders.map((holder) => holder.trim()),
      );
      navigate('/pagamento');
    } catch (error) {
      setFailure(messageFor(error));
    }
  };

  return (
    <CheckoutLayout
      step={1}
      title={TITLE}
      summary={
        <OrderSummary tickets={quote.tickets} couponCode={couponCode}>
          <CouponField problem={quote.couponProblem} />
        </OrderSummary>
      }
    >
      <form className={styles.form} onSubmit={submit} noValidate>
        <p className={styles.privacy}>
          Pode inventar: o que você escreve fica só neste navegador.{' '}
          <Button
            tone="text"
            onClick={() =>
              change({
                name: SAMPLE_NAMES[0] ?? '',
                email: 'marina@exemplo.com',
                holders: quote.tickets.map((_, index) => SAMPLE_NAMES[index] ?? ''),
                accepted: true,
              })
            }
          >
            Preencher com dados de exemplo
          </Button>
        </p>
        <fieldset className={styles.group}>
          <legend>Quem compra</legend>
          <Field
            label="Nome completo"
            autoComplete="name"
            value={answers.name}
            onChange={(event) => changeName(event.target.value)}
            error={showsErrors ? errors.name : null}
          />
          <Field
            label="E-mail"
            type="email"
            autoComplete="email"
            value={answers.email}
            onChange={(event) => change({ email: event.target.value })}
            error={showsErrors ? errors.email : null}
          />
        </fieldset>
        <fieldset className={styles.group}>
          <legend>Nome em cada ingresso</legend>
          {quote.tickets.map(({ sectorId, kind }, index) => (
            <Field
              key={index}
              label={`${index + 1}. ${SECTOR_NAMES[sectorId]}, ${KIND_NAMES[kind]}`}
              hint={kind === 'half' ? 'O documento da meia é conferido na entrada' : ''}
              autoComplete="off"
              value={answers.holders[index] ?? ''}
              onChange={(event) =>
                change({
                  holders: answers.holders.map((holder, place) =>
                    place === index ? event.target.value : holder,
                  ),
                })
              }
              error={showsErrors ? (errors.holders[index] ?? null) : null}
            />
          ))}
        </fieldset>
        <CheckField
          label="Li as regras do show: maior de 18, ou de 16 a 17 com responsável, e documento com foto na entrada."
          checked={answers.accepted}
          onChange={(event) => change({ accepted: event.target.checked })}
          error={showsErrors ? errors.accepted : null}
        />
        {failure && <Notice tone="bad" title={failure} />}
        <div className={styles.actions}>
          <Button type="submit" tone="sun">
            Ir para o pagamento
          </Button>
          <ButtonLink href="/#ingressos" tone="text">
            Mudar os ingressos
          </ButtonLink>
        </div>
      </form>
    </CheckoutLayout>
  );
}
