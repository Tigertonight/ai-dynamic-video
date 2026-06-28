// bezier.js — shared cubic-bezier easing solver.
// Used by both the HTML render pipeline and any in-browser motion module so that
// preview easing == render easing == export easing (single source of truth).
//
// Usage:
//   const { cubicBezier, EASE } = require("./bezier");
//   const eased = cubicBezier(0.16, 1, 0.30, 1)(t);   // t in [0,1] -> eased [0,1]
//   const v = v0 + (v1 - v0) * eased;

"use strict";

// Returns an easing function f(t) for cubic-bezier(x1,y1,x2,y2), t and result in [0,1].
// Solves for x via Newton-Raphson + bisection fallback (same approach as browsers).
function cubicBezier(x1, y1, x2, y2) {
  const NEWTON_ITER = 5;
  const NEWTON_MIN_SLOPE = 0.001;
  const SUBDIV_PRECISION = 1e-7;
  const SUBDIV_MAX = 12;

  const A = (a, b) => 1.0 - 3.0 * b + 3.0 * a;
  const B = (a, b) => 3.0 * b - 6.0 * a;
  const C = (a) => 3.0 * a;
  const calc = (t, a, b) => ((A(a, b) * t + B(a, b)) * t + C(a)) * t;
  const slope = (t, a, b) => 3.0 * A(a, b) * t * t + 2.0 * B(a, b) * t + C(a);

  function tForX(x) {
    let guess = x;
    for (let i = 0; i < NEWTON_ITER; i++) {
      const s = slope(guess, x1, x2);
      if (s < NEWTON_MIN_SLOPE) break;
      const xEst = calc(guess, x1, x2) - x;
      guess -= xEst / s;
    }
    // bisection fallback
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < SUBDIV_MAX; i++) {
      const xEst = calc(t, x1, x2) - x;
      if (Math.abs(xEst) < SUBDIV_PRECISION) return t;
      if (xEst > 0) hi = t; else lo = t;
      t = (lo + hi) / 2;
    }
    return t;
  }

  return function ease(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    if (x1 === y1 && x2 === y2) return t; // linear
    return calc(tForX(t), y1, y2);
  };
}

// Project easing vocabulary (mirrors references/motion-physics-and-timing.md §1)
const EASE = {
  out: cubicBezier(0.16, 1, 0.30, 1),
  outStrong: cubicBezier(0.22, 1, 0.36, 1),
  in: cubicBezier(0.55, 0, 1, 0.45),
  inOut: cubicBezier(0.65, 0, 0.35, 1),
  inOutQuart: cubicBezier(0.76, 0, 0.24, 1),
  back: cubicBezier(0.34, 1.56, 0.64, 1),
  linear: (t) => t,
};

// Clamped linear interpolation with optional easing.
function interp(f, [f0, f1], [v0, v1], ease = EASE.out) {
  if (f1 === f0) return v1;
  const t = Math.min(1, Math.max(0, (f - f0) / (f1 - f0)));
  return v0 + (v1 - v0) * ease(t);
}

// Gentle overshoot-and-settle (for the END of a human reach). t in [0,1].
function easeOutBackSoft(t) {
  const c1 = 1.10, c3 = c1 + 1, u = t - 1;
  return 1 + c3 * u * u * u + c1 * u * u;
}

// humanMove — natural pointer/symbol motion between two screen points.
// Real hands: accelerate -> fastest mid -> hard decel into target -> slight overshoot+settle,
// along a slightly curved path, with micro hand-jitter that fades to zero at the end.
// p0/p1 = {x,y}, t in [0,1], seed varies arc/jitter so repeated moves differ. Returns {x,y}.
// Use for travels >120px; for short hops/press-dips use plain interp. Total reach ~0.6-0.8s.
function humanMove(p0, p1, t, seed = 0) {
  t = Math.min(1, Math.max(0, t));
  const e = easeOutBackSoft(t);
  const dx = p1.x - p0.x, dy = p1.y - p0.y, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len; // unit normal -> perpendicular bow
  const bow = Math.min(70, len * 0.16) * ((seed % 2) ? 1 : -1) * (0.6 + 0.4 * (((seed * 53) % 7) / 7));
  const arc = Math.sin(t * Math.PI) * bow;
  let x = p0.x + dx * e + nx * arc;
  let y = p0.y + dy * e + ny * arc;
  const j = (1 - t) * 1.1; // micro hand-jitter, gone at t=1
  x += Math.sin(t * 47 + seed * 3) * j * 0.9;
  y += Math.cos(t * 41 + seed * 5) * j * 0.9;
  return { x, y };
}

module.exports = { cubicBezier, EASE, interp, easeOutBackSoft, humanMove };
