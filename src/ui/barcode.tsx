// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { code128Widths } from './code128';

interface BarcodeProps {
  text: string;
  className?: string | undefined;
}

const HEIGHT = 60;

export function Barcode({ text, className }: BarcodeProps) {
  const widths = code128Widths(text);
  const starts = widths.map((_, index) =>
    widths.slice(0, index).reduce((total, width) => total + width, 0),
  );
  const total = widths.reduce((sum, width) => sum + width, 0);
  const bars = widths
    .map((width, index) =>
      index % 2 === 0 ? `M${starts[index] ?? 0} 0h${width}v${HEIGHT}h-${width}z` : '',
    )
    .join('');
  return (
    <svg
      className={className}
      viewBox={`0 0 ${total} ${HEIGHT}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={`Código de barras de demonstração. Quem ler encontra o texto ${text}.`}
      shapeRendering="crispEdges"
    >
      <path d={bars} fill="currentcolor" />
    </svg>
  );
}
