// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useEffect, useState } from 'react';
import { Button } from './button';

const FEEDBACK_MS = 2500;
type CopyState = 'idle' | 'copied' | 'failed';

const FEEDBACK: Record<Exclude<CopyState, 'idle'>, string> = {
  copied: 'Copiado',
  failed: 'Selecione o texto e copie',
};

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<CopyState>('idle');
  useEffect(() => {
    if (state === 'idle') return undefined;
    const timer = setTimeout(() => setState('idle'), FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      // Navegador antigo ou permissão negada: a pessoa ainda pode selecionar o texto.
      setState('failed');
    }
  };

  return (
    <Button onClick={() => void copy()} aria-live="polite">
      {state === 'idle' ? label : FEEDBACK[state]}
    </Button>
  );
}
