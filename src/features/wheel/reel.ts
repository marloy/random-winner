const wrap = (index: number, size: number) => ((index % size) + size) % size;
export const accelerationSteps = 4;
export const brakingSteps = 12;

export function participantAt(size: number, center: number, step: number) {
  return wrap(center + step, size);
}

export function pickWinner(size: number) {
  // Reject the incomplete final interval so every entry has the same chance.
  const range = 2 ** 32;
  if (!Number.isInteger(size) || size < 2 || size > range) throw new RangeError("Invalid draw size");
  const limit = range - range % size;
  const value = new Uint32Array(1);
  do {
    crypto.getRandomValues(value);
  } while (value[0] >= limit);
  return value[0] % size;
}

export function planSpin(size: number, from: number, winner: number) {
  // Keep the start and stop in list order. Sample only the fast middle
  // when a full rotation would take too long to follow from the audience.
  const distance = 36 + wrap(winner - from - 36, size);
  const steps = Math.min(44, distance);
  const skipped = distance - steps;
  const cruiseSteps = steps - accelerationSteps - brakingSteps;
  return {
    steps,
    cruiseSteps,
    indexAt(step: number) {
      const progress = Math.max(0, Math.min(1, (step - accelerationSteps) / cruiseSteps));
      return participantAt(size, from, step + Math.round(skipped * progress));
    },
  };
}

export function visibleRows(position: number, indexAt: (step: number) => number) {
  const center = Math.round(position);
  return Array.from({ length: 7 }, (_, slot) => {
    const step = center + slot - 3;
    const distance = step - position;
    const angle = distance * Math.PI / 6;
    const depth = Math.max(0, Math.cos(angle));
    const offset = Math.sin(angle) * 208;
    return {
      step,
      index: indexAt(step),
      style: {
        transform: `translateY(${offset - 50}%) rotateX(${-30 * distance}deg) scale(${0.54 + 0.46 * depth})`,
        opacity: depth ** 3,
      },
    };
  });
}

export function resultRows(remaining: number, next: number) {
  // The center is reserved for the winner. Show each remaining entry at most once.
  const above = Math.floor(remaining / 2);
  const below = remaining - above;
  return visibleRows(0, step => {
    if (!remaining || step === 0) return -1;
    return participantAt(remaining, next, step > 0 ? step - 1 : step);
  }).filter(({ step }) => step >= -above && step <= below);
}
