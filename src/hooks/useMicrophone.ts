import { useCallback, useEffect, useRef, useState } from 'react';
import { getAudioContext } from '../audio/synth';

export interface MicAnalyser {
  analyser: AnalyserNode;
  sampleRate: number;
  timeDomain: Float32Array<ArrayBuffer>;
  freqData: Uint8Array<ArrayBuffer>;
}

export function useMicrophone() {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const analyserRef = useRef<MicAnalyser | null>(null);

  const stop = useCallback(() => {
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    analyserRef.current = null;
    setIsListening(false);
  }, []);

  const start = useCallback(async () => {
    setError(null);
    try {
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;
      const source = ctx.createMediaStreamSource(stream);
      sourceRef.current = source;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0.2;
      source.connect(analyser);

      analyserRef.current = {
        analyser,
        sampleRate: ctx.sampleRate,
        timeDomain: new Float32Array(analyser.fftSize),
        freqData: new Uint8Array(analyser.frequencyBinCount),
      };
      setIsListening(true);
    } catch (err) {
      console.error('Error al acceder al micrófono:', err);
      setError(
        'No se pudo acceder al micrófono. Revisa los permisos del navegador o usa el modo manual.'
      );
      stop();
    }
  }, [stop]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    isListening,
    error,
    start,
    stop,
    getAnalyser: () => analyserRef.current,
  };
}
