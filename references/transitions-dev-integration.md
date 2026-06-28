# transitions.dev — Portable CSS Micro-Transitions (vendored skill)

Source: https://transitions.dev (jakubantalik/transitions.dev). The full upstream skill
payload is vendored under `references/transitions-dev/` — 21 per-transition reference files
(`01-card-resize.md` … `21-accordion.md`), `_root.css` (universal `:root` token block), and
the upstream `SKILL.md` (decision rules + motion tokens + output format).

## What this gives us (and where it fits)

These are **production-grade, framework-free CSS transitions** for real UI micro-interactions:
number pop-in, notification badge, modal/dropdown open-close, success check (with SVG stroke
draw), skeleton→content reveal, shimmer text, sliding tabs, tooltip, staggered text reveal,
card 3D tilt, accordion, error shake, etc. Each ships semantic CSS custom properties, a
`prefers-reduced-motion` guard, and (where needed) a tiny JS replay snippet.

This is the **third leg** of the motion toolbox, and it's complementary, not a replacement:

| Layer | Tool | Use for |
|---|---|---|
| JS timeline orchestration | anime.js / GSAP | scene-level choreography, draw-on, morph, motion-path, Flip, big staggers |
| Single human pointer/symbol | `scripts/bezier.js` humanMove | the one persistent cursor / energy-dot trajectory |
| **UI micro-transitions** | **transitions.dev CSS** | **polishing the real-product-UI mock**: a counter ticking, a badge popping, a status pill swapping, a tab pill sliding, a skeleton resolving, a check drawing |

For product promo films that mock a **real product UI** (e.g. Diga: chat window, status
chips, progress, sidebar), these CSS transitions make the simulated interface feel *alive and
real* far more cheaply than hand-animating each piece. Reach for them whenever a shot shows a
believable app surface doing something.

## CRITICAL: making them work in the FRAME-DRIVEN render pipeline

The render pipeline drives everything from `window.__setTime(frame, fps)` and screenshots each
frame deterministically. CSS `transition:`/`@keyframes` run on the browser's own clock, which
**desyncs from frame seeking** — same failure mode as anime.js/GSAP autoplay. So:

- **Pure-CSS looping transitions** (shimmer text, skeleton pulse) — these are `@keyframes` on a
  loop. In a seek-based render they will NOT advance correctly (the wall clock is frozen between
  seeks). To use them frame-driven, either (a) re-implement the same visual as a GSAP/anime
  timeline seeked by `__setTime`, OR (b) accept them only in `?preview=1` live mode.
- **State-triggered transitions** (modal open, badge pop, number pop-in, tab slide, success
  check, accordion) — these fire when a class/attribute flips (`.is-open`, `data-state`,
  `.is-animating`). In frame-driven rendering you must **drive the state flip + replay from the
  time axis**, and you cannot rely on CSS `transition` to tween between seeks. Two options:

  1. **Steal the design, drive with GSAP/anime** (recommended for render): copy the transition's
     keyframe values (distance/scale/blur/easing from the reference file's tunable vars + the
     motion-token table) and rebuild it as a `paused` GSAP/anime timeline tweened by `__setTime`.
     You keep the exact tuned look, but the engine seeks deterministically.
  2. **Snap states at frame boundaries** (cheap, no tween): if you only need the *end states* at
     certain times (e.g. badge appears at 3.0s, tab is on #2 by 5.0s), just toggle the class
     inside `__setTime` based on `sec` and disable the CSS transition — acceptable when the
     element is small/secondary and a hard snap reads fine.

**Rule:** in `?preview=1` live mode all 21 work as-is (real browser clock). In deterministic
render (the mp4 path), treat them as **design specs** — lift the values into a seeked GSAP/anime
timeline, or snap states. Don't expect raw CSS `transition`/loop `@keyframes` to tween across
seeked frames.

## How to apply

1. When a film shot mocks a real UI element doing a micro-interaction (counter, badge, status
   swap, tab, skeleton, check, tooltip, accordion, tilt), open the matching
   `references/transitions-dev/NN-*.md` and read its tunable vars + CSS.
2. For **live HTML / `?preview=1` demos or non-rendered web deliverables** → paste the snippet
   verbatim per the upstream `SKILL.md` output format (root vars once, snippet, HTML hooks,
   keep the reduced-motion guard, JS replay if listed).
3. For the **frame-driven mp4 render** → lift the values into a `paused` GSAP/anime timeline
   seeked by `__setTime` (see `gsap-integration.md` / `animejs-integration.md`), or snap states
   at frame boundaries. Reuse the exact distance/scale/blur/easing tokens so the look matches.
4. The upstream `SKILL.md` decision rules ("trigger + small dot floating → notification badge",
   etc.) are a good picker — consult it to choose the right transition for a given UI moment.

## Index
See `references/transitions-dev/SKILL.md` for the full quick-reference table, decision rules,
and motion-token vocabulary. Per-transition files are `references/transitions-dev/01..21-*.md`;
the shared token block is `references/transitions-dev/_root.css`.
