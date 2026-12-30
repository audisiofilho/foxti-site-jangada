// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import type { Instant } from './calendar';

export interface Invite {
  uid: string;
  title: string;
  place: string;
  description: string;
  start: Instant;
  end: Instant;
  createdAt: Instant;
}

const MAX_LINE_BYTES = 75;

function utcStamp(instant: Instant): string {
  return new Date(instant).toISOString().replace(/[-:]|\.\d{3}/g, '');
}

function escapeText(text: string): string {
  return text.replace(/[\\;,]/g, (sign) => `\\${sign}`).replaceAll('\n', '\\n');
}

/** A norma (RFC 5545) corta linhas em 75 bytes, e letra com acento ocupa dois. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  let bytes = 0;
  let folded = '';
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > MAX_LINE_BYTES) {
      folded += '\r\n ';
      bytes = 1;
    }
    folded += char;
    bytes += size;
  }
  return folded;
}

export function toIcs(invite: Invite): string {
  return (
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//FoxTI//Noite da Jangada//PT-BR',
      'BEGIN:VEVENT',
      `UID:${invite.uid}`,
      `DTSTAMP:${utcStamp(invite.createdAt)}`,
      `DTSTART:${utcStamp(invite.start)}`,
      `DTEND:${utcStamp(invite.end)}`,
      `SUMMARY:${escapeText(invite.title)}`,
      `LOCATION:${escapeText(invite.place)}`,
      `DESCRIPTION:${escapeText(invite.description)}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ]
      .map(fold)
      .join('\r\n') + '\r\n'
  );
}
