// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useEffect, useRef, useState, type RefObject } from 'react';
import { createQrReader, type QrReader } from '../browser/qr-reader';

const SCAN_INTERVAL = 180;

export type CameraState = 'closed' | 'opening' | 'open' | 'denied' | 'missing';

interface Camera {
  videoRef: RefObject<HTMLVideoElement | null>;
  state: CameraState;
  open: () => void;
  close: () => void;
}

function failureOf(error: unknown): CameraState {
  const isDenied = error instanceof DOMException && error.name === 'NotAllowedError';
  return isDenied ? 'denied' : 'missing';
}

/** Liga a câmera de trás e procura QR Code até alguém fechar. Pausada, mostra a imagem sem ler. */
export function useCamera(isPaused: boolean, onCode: (code: string) => void): Camera {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [wantsOpen, setWantsOpen] = useState(false);
  const [state, setState] = useState<CameraState>('closed');
  const [reader, setReader] = useState<{ read: QrReader } | null>(null);
  const latest = useRef(onCode);
  useEffect(() => {
    latest.current = onCode;
  });

  useEffect(() => {
    if (!wantsOpen) return undefined;
    let stream: MediaStream | null = null;
    let isCurrent = true;
    const stop = () => stream?.getTracks().forEach((track) => track.stop());

    const start = async () => {
      try {
        const [opened, read] = await Promise.all([
          navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }),
          createQrReader(),
        ]);
        stream = opened;
        const video = videoRef.current;
        if (!isCurrent || !video) {
          stop();
          return;
        }
        video.srcObject = stream;
        await video.play();
        setReader({ read });
        setState('open');
      } catch (error) {
        stop();
        if (!isCurrent) return;
        setState(failureOf(error));
        setWantsOpen(false);
      }
    };
    void start();
    return () => {
      isCurrent = false;
      stop();
      setReader(null);
    };
  }, [wantsOpen]);

  useEffect(() => {
    if (!reader || isPaused) return undefined;
    let isCurrent = true;
    let timer: ReturnType<typeof setTimeout>;
    const scan = async () => {
      const video = videoRef.current;
      const code = video ? await reader.read(video).catch(() => null) : null;
      if (!isCurrent) return;
      if (code) latest.current(code);
      else timer = setTimeout(() => void scan(), SCAN_INTERVAL);
    };
    void scan();
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [reader, isPaused]);

  return {
    videoRef,
    state,
    open: () => {
      setState('opening');
      setWantsOpen(true);
    },
    close: () => {
      setState('closed');
      setWantsOpen(false);
    },
  };
}
