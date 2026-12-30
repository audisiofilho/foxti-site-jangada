// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

export interface TicketRef {
  ticketId: string;
  version: number;
}

const PREFIX = 'NJ1';
/** 80 bits: curto para o QR Code ficar fácil de ler e longo demais para adivinhar. */
const SIGNATURE_BYTES = 10;
/** Letras maiúsculas e números, que o QR Code guarda em menos espaço. */
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

/**
 * A chave está aqui porque a demonstração não tem servidor, e quem lê este arquivo consegue
 * assinar um ingresso. No ar, ela fica só no servidor, e é ele que assina e confere.
 */
const DEMO_KEY = 'noite-da-jangada/chave-de-demonstracao';

function toBase32(bytes: Uint8Array): string {
  let bits = 0;
  let pending = 0;
  let text = '';
  for (const byte of bytes) {
    pending = (pending << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      text += BASE32.charAt((pending >> bits) & 31);
    }
    pending &= (1 << bits) - 1;
  }
  return text;
}

/** Assina o conteúdo do QR Code com HMAC-SHA-256, para ninguém fabricar ingresso. */
export class TicketSigner {
  private readonly key: Promise<CryptoKey>;

  constructor(secret = DEMO_KEY) {
    this.key = crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
  }

  async codeFor({ ticketId, version }: TicketRef): Promise<string> {
    const content = `${PREFIX}.${ticketId}.${version}`;
    return `${content}.${await this.signatureOf(content)}`;
  }

  /** Devolve o ingresso só quando a assinatura confere. */
  async read(code: string): Promise<TicketRef | null> {
    const [, content, ticketId, version, signature] =
      /^(NJ1\.([A-Z0-9]+)\.(\d{1,4}))\.([A-Z2-7]+)$/.exec(code.trim()) ?? [];
    if (!content || !ticketId || !signature) return null;
    if ((await this.signatureOf(content)) !== signature) return null;
    return { ticketId, version: Number(version) };
  }

  private async signatureOf(content: string): Promise<string> {
    const signature = await crypto.subtle.sign(
      'HMAC',
      await this.key,
      new TextEncoder().encode(content),
    );
    return toBase32(new Uint8Array(signature).slice(0, SIGNATURE_BYTES));
  }
}
