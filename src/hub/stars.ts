import type { CSSProperties } from "react";

/** Small deterministic PRNG (mulberry32) so the starfield never jumps. */
export const rng = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const makeStars = (
  count: number,
  width: number,
  height: number,
  seed: number,
): CSSProperties[] => {
  const random = rng(seed);
  return Array.from({ length: count }, () => {
    const big = random() > 0.93;
    const size = big ? 2.2 : random() * 1.4 + 0.5;
    return {
      position: "absolute",
      left: random() * width,
      top: random() * height,
      width: size,
      height: size,
      borderRadius: "50%",
      background: "#F2EFE8",
      opacity: big ? 0.9 : random() * 0.55 + 0.15,
      boxShadow: big ? "0 0 6px rgba(242,239,232,.8)" : "none",
    };
  });
};
