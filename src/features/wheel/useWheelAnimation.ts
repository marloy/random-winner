import { useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { gsap } from "gsap";
import type { AppDispatch, RootState } from "../../app/store.ts";
import { setWinnerIndex, startSpin } from "../../slices/wheelSlice.ts";
import { EXTRA_SPINS, VISIBLE_ITEMS } from "./constants.ts";
import confetti from "canvas-confetti";

// The reel is one row tall, so translating it by 100% always moves one row.
const rowYPercent = (row: number) => (Math.floor(VISIBLE_ITEMS / 2) - row) * 100;

export const useWheelAnimation = () => {
  const { participants, winnerIndex, isSpinning } = useSelector((state: RootState) => state.wheel);

  const dispatch = useDispatch<AppDispatch>();
  const reelRef = useRef<HTMLDivElement>(null);

  const spin = useCallback(() => {
    if (!participants.length || !reelRef.current) return;

    dispatch(startSpin());

    const index = getSecureRandomIndex(participants.length);
    const finalRow = participants.length * EXTRA_SPINS + index;

    gsap.to(reelRef.current, {
      yPercent: rowYPercent(finalRow),
      duration: 10,
      ease: "power4.inOut",
      onComplete: () => {
        if (!reelRef.current) return;
        // Return to the same participant in the second copy for the next spin.
        gsap.set(reelRef.current, { yPercent: rowYPercent(participants.length + index) });
        dispatch(setWinnerIndex(index));
        confettiShot();
      },
    });
  }, [dispatch, participants]);

  const list = Array(EXTRA_SPINS + VISIBLE_ITEMS).fill(participants).flat();

  return {
    spin,
    reelRef,
    list,
    winnerRow: winnerIndex === null ? null : participants.length + winnerIndex,
    isSpinning
  };
};

function getSecureRandomIndex(max: number) {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % max;
}

function confettiShot() {
  confetti({
    particleCount: 100,
    angle: 50,
    spread: 70,
    origin: { x: 0, y: 0.8 },
    ticks: 150,
    startVelocity: 80,
  });

  confetti({
    particleCount: 100,
    angle: 130,
    spread: 70,
    origin: { x: 1, y: 0.8 },
    ticks: 150,
    startVelocity: 80,
  });
}
