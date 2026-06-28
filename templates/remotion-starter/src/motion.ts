// motion.ts — motion tokens for Remotion. SAME values as scripts/bezier.js and
// references/motion-physics-and-timing.md §10, so the Remotion look == HTML-prototype look.

import { interpolate, Easing, spring as remotionSpring } from "remotion";

// Cubic-bezier easing tokens (Remotion's Easing.bezier matches CSS cubic-bezier).
export const EASE = {
  out: Easing.bezier(0.16, 1, 0.30, 1), // expo.out — default entrance
  outStrong: Easing.bezier(0.22, 1, 0.36, 1),
  in: Easing.bezier(0.55, 0, 1, 0.45), // exit
  inOut: Easing.bezier(0.65, 0, 0.35, 1), // transition / camera
  inOutQuart: Easing.bezier(0.76, 0, 0.24, 1),
  back: Easing.bezier(0.34, 1.56, 0.64, 1), // pop / emphasis
};

export const STAGGER = { tight: 0.04, base: 0.06, loose: 0.1, scene: 0.15 }; // seconds
export const DUR = { micro: 0.2, ui: 0.55, card: 0.75, scene: 1.0, camera: 1.5, hold: 2.0 };

// spring presets (motion-physics §1)
export const SPRING = {
  ui: { damping: 30, stiffness: 320, mass: 1 },
  card: { damping: 26, stiffness: 220, mass: 1 },
  hero: { damping: 24, stiffness: 140, mass: 1.1 },
  cursor: { damping: 35, stiffness: 400, mass: 0.8 },
};

// Frame-based eased interpolation helper.
export function anim(
  frame: number,
  fromFrame: number,
  toFrame: number,
  fromVal: number,
  toVal: number,
  easing = EASE.out
) {
  return interpolate(frame, [fromFrame, toFrame], [fromVal, toVal], {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

// Spring value (physical settle) — use SPRING presets.
export function springVal(
  frame: number,
  fps: number,
  config = SPRING.card,
  delay = 0
) {
  return remotionSpring({ frame: frame - delay, fps, config });
}

// Stagger delay in frames for item i.
export function staggerFrames(i: number, fps: number, each = STAGGER.base) {
  return Math.round(i * each * fps);
}
