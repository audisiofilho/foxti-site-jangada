// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState, type SyntheticEvent } from 'react';
import { useBoxOffice } from '../../app/box-office-context';
import type { Sector } from '../../domain/lots';
import { isEmail, isFullName } from '../../domain/person';
import { Button } from '../../ui/button';
import { Field } from '../../ui/field';
import styles from './waitlist-form.module.css';

export function WaitlistForm({ sector }: { sector: Sector }) {
  const { checkout } = useBoxOffice();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [showsErrors, setShowsErrors] = useState(false);
  const [joinedAs, setJoinedAs] = useState<string | null>(null);

  if (joinedAs) {
    return (
      <p role="status">
        <strong>Você está na lista.</strong> Se abrir vaga no {sector.name}, o aviso vai para{' '}
        {joinedAs}, na ordem de chegada.
      </p>
    );
  }

  if (!isOpen) {
    return (
      <div className={styles.form}>
        <p>
          <strong>Esgotou.</strong> Quando alguém desiste, a vaga vai para a lista de espera.
        </p>
        <Button tone="quiet" onClick={() => setIsOpen(true)}>
          Entrar na lista de espera
        </Button>
      </div>
    );
  }

  const nameError = isFullName(name) ? null : 'Escreva nome e sobrenome';
  const emailError = isEmail(email) ? null : 'Escreva um e-mail completo, como ana@exemplo.com';

  const join = (event: SyntheticEvent) => {
    event.preventDefault();
    if (nameError || emailError) {
      setShowsErrors(true);
      return;
    }
    checkout.joinWaitlist({ name: name.trim(), email: email.trim(), sectorId: sector.id });
    setJoinedAs(email.trim());
  };

  return (
    <form className={styles.form} onSubmit={join} noValidate>
      <Field
        label="Nome completo"
        autoFocus
        autoComplete="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={showsErrors ? nameError : null}
      />
      <Field
        label="E-mail"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={showsErrors ? emailError : null}
      />
      <Button type="submit" tone="quiet">
        Entrar na lista de espera
      </Button>
    </form>
  );
}
