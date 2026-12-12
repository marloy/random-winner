import { useCallback, useEffect, useRef, useState } from "react";

function pluck(
  context: AudioContext,
  at: number,
  frequency: number,
  duration: number,
  volume: number,
) {
  const tone = context.createOscillator();
  const envelope = context.createGain();
  tone.frequency.setValueAtTime(frequency, at);
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(volume, at + 0.003);
  envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  tone.connect(envelope).connect(context.destination);
  tone.start(at);
  tone.stop(at + duration);
}

export function useDrawSound() {
  const [enabled, setEnabled] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const lastTick = useRef(-Infinity);

  const close = useCallback(() => {
    // Closing also cancels notes already scheduled on the audio clock.
    const context = audio.current;
    audio.current = null;
    lastTick.current = -Infinity;
    void context?.close().catch(() => {});
  }, []);

  useEffect(() => close, [close]);

  const prepare = useCallback(() => {
    const context = audio.current;
    if (!context || context.state === "running") return;
    void context.resume().catch(() => {
      if (audio.current !== context) return;
      close();
      setEnabled(false);
    });
  }, [close]);

  const toggle = useCallback(() => {
    if (audio.current) {
      close();
      setEnabled(false);
      return;
    }

    try {
      audio.current = new AudioContext();
      prepare();
      setEnabled(true);
    } catch {
      close();
    }
  }, [close, prepare]);

  const tick = useCallback(() => {
    const context = audio.current;
    if (context?.state !== "running") return;
    const now = context.currentTime;
    if (now - lastTick.current < 0.085) return;
    lastTick.current = now;
    pluck(context, now, 660, 0.075, 0.055);
    pluck(context, now, 2140, 0.026, 0.012);
  }, []);

  const celebrate = useCallback(() => {
    const context = audio.current;
    if (context?.state !== "running") return;
    const now = context.currentTime;
    [392, 493.88, 587.33, 783.99].forEach((frequency, index) => {
      pluck(context, now + 0.105 * index, frequency, index === 3 ? 0.68 : 0.36, 0.09);
    });
  }, []);

  return { enabled, toggle, prepare, tick, celebrate };
}
