// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { JangadaShape } from '../../ui/jangada';
import styles from './sunset-scene.module.css';

const SEA_LEFT = -2400;
const SEA_RIGHT = 2400;
const SEA_FLOOR = 680;

/** Uma linha de ondas de um lado ao outro, larga o bastante para qualquer tela. */
function wave(top: number, height: number): string {
  const length = 150;
  const crests = (SEA_RIGHT - SEA_LEFT) / length - 1;
  return `M${SEA_LEFT} ${top}q${length / 2}-${height} ${length} 0${`t${length} 0`.repeat(crests)}V${SEA_FLOOR}H${SEA_LEFT}z`;
}

export function SunsetScene() {
  return (
    <svg
      className={styles.scene}
      viewBox="0 0 1200 680"
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-label="Jangadas de vela branca no mar, com o sol se pondo atrás"
    >
      <g className={styles.sun}>
        <circle cx="850" cy="400" r="250" fill="#ff8d6b" />
        <circle cx="850" cy="400" r="185" fill="#ffd23f" />
      </g>
      <path d={`M${SEA_LEFT} 440H${SEA_RIGHT}V${SEA_FLOOR}H${SEA_LEFT}z`} fill="#1b3fa8" />
      <path
        d="M690 452h320M720 470h260M760 490h180M800 512h100"
        stroke="#ffd23f"
        strokeWidth="7"
        strokeLinecap="round"
        opacity=".85"
      />
      <g transform="translate(560 334) scale(.34)">
        <g className={styles.far}>
          <JangadaShape />
        </g>
      </g>
      <g transform="translate(1040 322) scale(.4)">
        <g className={styles.farther}>
          <JangadaShape />
        </g>
      </g>
      <path d={wave(520, 22)} fill="#16348d" />
      <g transform="translate(735 170)">
        <g className={styles.near}>
          <JangadaShape />
        </g>
      </g>
      <path d={wave(596, 24)} fill="#11296f" />
    </svg>
  );
}
