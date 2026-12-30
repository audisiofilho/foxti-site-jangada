// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

type QrSource = HTMLVideoElement | HTMLImageElement;

/** Lê um QR Code de uma imagem. Devolve nulo quando não acha nenhum. */
export type QrReader = (source: QrSource) => Promise<string | null>;

interface NativeDetector {
  detect(source: QrSource): Promise<{ rawValue: string }[]>;
}

interface NativeDetectorClass {
  new (options: { formats: string[] }): NativeDetector;
  getSupportedFormats(): Promise<string[]>;
}

/** Acima disto a leitura fica lenta em celular simples e não acerta mais. */
const LARGEST_SIDE = 960;

function nativeDetectorClass(): NativeDetectorClass | null {
  return 'BarcodeDetector' in window ? (window.BarcodeDetector as NativeDetectorClass) : null;
}

async function nativeReader(): Promise<QrReader | null> {
  const Detector = nativeDetectorClass();
  if (!Detector) return null;
  const formats = await Detector.getSupportedFormats();
  if (!formats.includes('qr_code')) return null;
  const detector = new Detector({ formats: ['qr_code'] });
  return async (source) => (await detector.detect(source))[0]?.rawValue ?? null;
}

function sizeOf(source: QrSource): { width: number; height: number } {
  return source instanceof HTMLVideoElement
    ? { width: source.videoWidth, height: source.videoHeight }
    : { width: source.naturalWidth, height: source.naturalHeight };
}

async function scriptReader(): Promise<QrReader> {
  const { default: jsQR } = await import('jsqr');
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  return (source) => {
    const { width, height } = sizeOf(source);
    if (!context || width === 0) return Promise.resolve(null);
    const scale = Math.min(1, LARGEST_SIDE / Math.max(width, height));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    return Promise.resolve(jsQR(data, canvas.width, canvas.height)?.data ?? null);
  };
}

/** Usa o leitor do próprio celular quando existe; senão, a biblioteca jsQR. */
export async function createQrReader(): Promise<QrReader> {
  return (await nativeReader()) ?? scriptReader();
}
