// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { totalOf } from '../../domain/order';
import { money } from '../../text/format';
import { Button } from '../../ui/button';
import type { MethodPanelProps } from '../method-picker';

export function PixPanel({ order, isBusy, onPay }: MethodPanelProps) {
  return (
    <>
      <p>
        O próximo passo mostra um QR Code e um código para copiar. Pague no aplicativo do seu banco
        enquanto os lugares estão guardados.
      </p>
      <Button
        tone="sun"
        disabled={isBusy}
        onClick={() => onPay({ installments: 1, cardToken: null })}
      >
        {isBusy ? 'Gerando o Pix' : `Gerar Pix de ${money(totalOf(order))}`}
      </Button>
    </>
  );
}
