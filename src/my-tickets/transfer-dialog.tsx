// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState, type SyntheticEvent } from 'react';
import { useBoxOffice } from '../app/box-office-context';
import type { Order, Ticket } from '../domain/order';
import { isFullName } from '../domain/person';
import { messageFor } from '../text/rule-messages';
import { Button } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { Field } from '../ui/field';

interface TransferDialogProps {
  order: Order;
  ticket: Ticket;
  onClose: () => void;
}

export function TransferDialog({ order, ticket, onClose }: TransferDialogProps) {
  const { afterSale } = useBoxOffice();
  const [holder, setHolder] = useState('');
  const [error, setError] = useState<string | null>(null);

  const transfer = (event: SyntheticEvent) => {
    event.preventDefault();
    if (!isFullName(holder)) {
      setError('Escreva nome e sobrenome de quem vai usar');
      return;
    }
    try {
      afterSale.transfer(order.code, ticket.id, holder.trim());
      onClose();
    } catch (failure) {
      setError(messageFor(failure));
    }
  };

  return (
    <Dialog title="Passar o ingresso" onClose={onClose}>
      <p>
        Sai um QR Code novo no nome da outra pessoa. O antigo, de {ticket.holder}, para de funcionar
        na mesma hora.
      </p>
      {ticket.kind === 'half' && !order.courtesy && (
        <p>
          <strong>É uma meia-entrada.</strong> Quem receber também precisa ter o direito e levar o
          documento.
        </p>
      )}
      <form onSubmit={transfer} noValidate style={{ display: 'grid', gap: '1rem' }}>
        <Field
          label="Nome completo de quem vai usar"
          autoComplete="off"
          autoFocus
          value={holder}
          onChange={(event) => setHolder(event.target.value)}
          error={error}
        />
        <Button type="submit" tone="sun">
          Passar o ingresso
        </Button>
      </form>
    </Dialog>
  );
}
