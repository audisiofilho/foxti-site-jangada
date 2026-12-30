// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState, type SyntheticEvent } from 'react';
import { useBoxOffice } from '../app/box-office-context';
import { SECTOR_NAMES, type SectorId } from '../domain/lots';
import { isEmail, isFullName } from '../domain/person';
import { MAX_TICKETS_PER_ORDER } from '../domain/quote';
import { ticketsText } from '../text/format';
import { messageFor } from '../text/rule-messages';
import { Button, ButtonLink } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { Field, SelectField } from '../ui/field';
import { Notice } from '../ui/notice';

const FORM_STYLE = { display: 'grid', gap: '1rem' };

export function CourtesyDialog({ onClose }: { onClose: () => void }) {
  const { ledger, producer } = useBoxOffice();
  const openSectors = ledger.offers().filter(({ lot }) => lot !== null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [sectorId, setSectorId] = useState<SectorId>(openSectors[0]?.sector.id ?? 'pista');
  const [count, setCount] = useState(1);
  const [showsErrors, setShowsErrors] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [issuedCode, setIssuedCode] = useState<string | null>(null);

  const nameError = isFullName(name) ? null : 'Escreva nome e sobrenome';
  const emailError = isEmail(email) ? null : 'Escreva um e-mail completo, como ana@exemplo.com';

  const issue = (event: SyntheticEvent) => {
    event.preventDefault();
    if (nameError || emailError) {
      setShowsErrors(true);
      return;
    }
    try {
      const order = producer.issueCourtesy({
        name: name.trim(),
        email: email.trim(),
        sectorId,
        count,
      });
      setIssuedCode(order.code);
    } catch (error) {
      setFailure(messageFor(error));
    }
  };

  if (issuedCode) {
    return (
      <Dialog title="Cortesia emitida" onClose={onClose}>
        <p>
          {ticketsText(count)} para {name.trim()}, com o código <strong>{issuedCode}</strong>. Ocupa
          lugar no {SECTOR_NAMES[sectorId]} e não entra na conta das vendas.
        </p>
        <ButtonLink href={`/meus-ingressos?compra=${issuedCode}`}>Ver os ingressos</ButtonLink>
      </Dialog>
    );
  }

  return (
    <Dialog title="Emitir cortesia" onClose={onClose}>
      {openSectors.length === 0 ? (
        <p>Nenhum setor tem vaga aberta agora.</p>
      ) : (
        <form style={FORM_STYLE} onSubmit={issue} noValidate>
          <Field
            label="Nome completo do convidado"
            autoComplete="off"
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={showsErrors ? nameError : null}
          />
          <Field
            label="E-mail do convidado"
            type="email"
            autoComplete="off"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={showsErrors ? emailError : null}
          />
          <SelectField
            label="Setor"
            value={sectorId}
            onChange={(event) => setSectorId(event.target.value as SectorId)}
          >
            {openSectors.map(({ sector, leftInLot }) => (
              <option key={sector.id} value={sector.id}>
                {sector.name} ({leftInLot} neste lote)
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Quantos ingressos"
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
          >
            {Array.from({ length: MAX_TICKETS_PER_ORDER }, (_, index) => (
              <option key={index} value={index + 1}>
                {index + 1}
              </option>
            ))}
          </SelectField>
          {failure && <Notice tone="bad" title={failure} />}
          <Button type="submit" tone="sun">
            Emitir cortesia
          </Button>
        </form>
      )}
    </Dialog>
  );
}
