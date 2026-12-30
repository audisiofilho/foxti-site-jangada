// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

/** A jangada em 312 × 414, com o mastro perto do centro. Usada na abertura, no ingresso e no caminho da compra. */
export function JangadaShape() {
  return (
    <>
      <path d="M96 8C190 110 236 220 244 330L96 344z" fill="#fff" />
      <path d="M96 8C140 120 160 230 160 338L96 344z" fill="#dfe7fb" />
      <path d="M96 200Q170 190 217 214L232 262Q166 236 96 248z" fill="#ff7461" />
      <path d="M92 0h8v372h-8z" fill="#5a2a1a" />
      <path d="M96 344l150-14" stroke="#5a2a1a" strokeWidth="7" />
      <path d="M-20 372H292l-26 34H10z" fill="#7a3b22" />
      <path d="M-20 372H292l-7 10H-13z" fill="#a35633" />
      <path d="M34 344h44v28H34z" fill="#5a2a1a" />
    </>
  );
}

export function JangadaIcon({ className }: { className?: string | undefined }) {
  return (
    <svg className={className} viewBox="-20 0 312 408" aria-hidden="true">
      <JangadaShape />
    </svg>
  );
}
