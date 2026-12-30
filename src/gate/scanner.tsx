// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Button } from '../ui/button';
import { cx } from '../ui/cx';
import styles from './scanner.module.css';
import { useCamera, type CameraState } from './use-camera';

const MESSAGES: Record<Exclude<CameraState, 'open'>, string> = {
  closed: 'A câmera lê o QR Code sozinha, sem apertar nada.',
  opening: 'Abrindo a câmera',
  denied: 'O navegador bloqueou a câmera. Libere nas permissões da página e tente de novo.',
  missing: 'Não achei câmera neste aparelho. Use os casos prontos ou procure pelo nome.',
};

interface ScannerProps {
  isPaused: boolean;
  onCode: (code: string) => void;
}

export function Scanner({ isPaused, onCode }: ScannerProps) {
  const { videoRef, state, open, close } = useCamera(isPaused, onCode);
  const isOpen = state === 'open';
  return (
    <div className={styles.scanner}>
      <div className={styles.view}>
        <video
          ref={videoRef}
          className={cx(styles.video, isOpen && styles.visible)}
          muted
          playsInline
          aria-label="Imagem da câmera"
        />
        <div className={styles.frame} aria-hidden="true" />
        {state !== 'open' && (
          <p className={styles.message} role="status">
            {MESSAGES[state]}
          </p>
        )}
      </div>
      {isOpen ? (
        <Button tone="quiet" wide onClick={close}>
          Fechar a câmera
        </Button>
      ) : (
        <Button tone="sun" wide disabled={state === 'opening'} onClick={open}>
          Abrir a câmera
        </Button>
      )}
    </div>
  );
}
