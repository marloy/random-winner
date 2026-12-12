import { useLayoutEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { gsap } from "gsap";
import confetti from "canvas-confetti";
import type { RootState } from "../../app/store";
import { finishSpin } from "../../slices/wheelSlice";
import { accelerationSteps, brakingSteps, participantAt, pickWinner, planSpin, resultRows, visibleRows } from "./reel";
import type { useDrawSound } from "./useDrawSound";

export type DrawSound = ReturnType<typeof useDrawSound>;

function celebrate() {
  for (const x of [0, 1]) {
    confetti({
      origin: { x, y: 0.65 }, angle: x ? 113 : 67, spread: 46,
      particleCount: 32, startVelocity: 38, ticks: 115, gravity: 0.85,
      colors: ["#007159", "#b40123", "#fff4df", "#408ecb"],
      disableForReducedMotion: true,
      zIndex: 1,
    });
  }
}

export function useWheelAnimation({ tick, celebrate: playChime }: DrawSound) {
  const { phase, participants, centerIndex } = useSelector((state: RootState) => state.wheel);
  const dispatch = useDispatch();
  const [frame, setFrame] = useState<{ position: number; indexAt: (step: number) => number } | null>(null);
  const size = participants.length;

  useLayoutEffect(() => {
    if (phase !== "spinning") return;
    const winner = size === 1 ? 0 : pickWinner(size);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function reveal() {
      setFrame(null);
      dispatch(finishSpin(winner));
      playChime();
      if (!reduced) celebrate();
    }

    if (reduced || size === 1) {
      const pause = gsap.delayedCall(0.45, reveal);
      return () => { pause.kill(); };
    }

    const { steps, cruiseSteps, indexAt } = planSpin(size, centerIndex, winner);
    const cursor = { position: 0 };
    let lastStep = 0;
    const motion = gsap.timeline({
      onUpdate() {
        const step = Math.round(cursor.position);
        if (step !== lastStep) tick();
        lastStep = step;
        setFrame({ position: cursor.position, indexAt });
      },
      onComplete: reveal,
    });
    // Match the slopes of quadratic acceleration and cubic braking to cruise speed.
    const speed = 10;
    motion
      .to(cursor, { position: accelerationSteps, duration: 2 * accelerationSteps / speed, ease: "power1.in" })
      .to(cursor, { position: steps - brakingSteps, duration: cruiseSteps / speed, ease: "none" })
      .to(cursor, { position: steps, duration: 3 * brakingSteps / speed, ease: "power2.out" });

    return () => { motion.kill(); };
  }, [phase, centerIndex, size, dispatch, tick, playChime]);

  if (phase === "spinning" && frame) return visibleRows(frame.position, frame.indexAt);
  if (phase === "won") return resultRows(size, centerIndex);
  if (size === 1) return visibleRows(0, () => 0).filter(row => row.step === 0);
  return visibleRows(0, step => participantAt(size, centerIndex, step));
}
