// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { chargedTotal, type Order } from '../../domain/order';
import { money } from '../../text/format';
import { CopyButton } from '../../ui/copy-button';
import { Countdown } from '../../ui/countdown';
import { QrCode } from '../../ui/qr-code';
import { BankRole } from '../bank-role';
import styles from './pix-waiting.module.css';

export function PixWaiting({ order }: { order: Order }) {
  const code = order.payment?.payCode ?? '';
  return (
    <>
      <div className={styles.pix}>
        <QrCode
          className={styles.qr}
          text={code}
          label="QR Code do Pix de demonstração, sem valor"
        />
        <div className={styles.steps}>
          <p className={styles.amount}>
            {money(chargedTotal(order))}
            <span>
              Vence em <Countdown until={order.holdUntil} className={styles.clock} />
            </span>
          </p>
          <ol>
            <li>Abra o aplicativo do seu banco e escolha Pix.</li>
            <li>Leia o QR Code ou cole o código.</li>
            <li>O ingresso aparece aqui assim que o pagamento cair.</li>
          </ol>
          <div>
            <p className={styles.code}>{code}</p>
            <CopyButton text={code} label="Copiar o código" />
          </div>
        </div>
      </div>
      <BankRole order={order} answers={[{ label: 'Confirmar o Pix', outcome: { status: 'paid' } }]}>
        Este código não tem valor e nenhum banco aceita. Confirme você mesmo para ver o ingresso
        sair.
      </BankRole>
    </>
  );
}
