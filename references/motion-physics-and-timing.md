# Motion Physics And Timing System (P0)

Use this reference whenever a video needs to feel "silky / fluid / dynamic" like Cursor, Linear, Vercel, Codex, Copilot, Gemini, or Claude launch films. This is the single most important file for that quality. The difference between a "dynamic PPT" and a launch-grade film is almost entirely in this layer: easing curves, stagger choreography, velocity continuity, and the 12 animation principles applied as code.

Read this BEFORE writing any animation code. The storyboard decides *what* moves; this file decides *how* it moves.

## 0. Core Thesis

Silky motion is not "more effects." It is:

1. A single shared easing system (no default/linear ease anywhere).
2. Overlapping, staggered entrances (nothing enters all at once).
3. Velocity continuity (exit speed of one element ≈ entry speed of the next).
4. Physical follow-through (elements settle, overshoot slightly, never hard-stop).
5. Motion that respects the 12 animation principles.

If a frame looks "stiff," it is almost always one of: linear ease, zero stagger, hard stop, or a teleport (position jump with no carried velocity).

## 1. The Easing Token System (mandatory)

Never use `ease`, `linear`, `ease-in-out` defaults, or raw `transition: all`. Define a fixed token set per project and reuse it. These are battle-tested values:

```ts
// motion/easing.ts — the project easing vocabulary
export const EASE = {
  // Entrances: fast start, long gentle settle. The "premium" feel.
  out:        "cubic-bezier(0.16, 1, 0.30, 1)",   // expo.out — default entrance
  outStrong:  "cubic-bezier(0.22, 1, 0.36, 1)",   // slightly softer expo
  outQuint:   "cubic-bezier(0.23, 1, 0.32, 1)",   // quint.out

  // Exits: slow start, accelerate away (mirror of entrance).
  in:         "cubic-bezier(0.55, 0, 1, 0.45)",   // expo.in
  inQuint:    "cubic-bezier(0.64, 0, 0.78, 0)",

  // Transitions / camera moves / morphs: ease both ends, no abrupt edges.
  inOut:      "cubic-bezier(0.65, 0, 0.35, 1)",   // power3.inOut — default transition
  inOutQuart: "cubic-bezier(0.76, 0, 0.24, 1)",

  // Overshoot / pop: for emphasis, badges, success, cursor clicks.
  back:       "cubic-bezier(0.34, 1.56, 0.64, 1)", // back.out — small overshoot
  backStrong: "cubic-bezier(0.68, -0.6, 0.32, 1.6)", // big overshoot (use sparingly)

  // Anticipation: pull back before moving (use rarely, for playful brands).
  anticipate: "cubic-bezier(0.68, -0.55, 0.27, 1.0)",
} as const;
```

Rules:

- **Default entrance = `EASE.out`.** It is the single most important curve for "expensive" feel.
- **Default transition/camera = `EASE.inOut`.**
- **Overshoot (`back`) only on emphasis moments** (counter landing, success check, badge pop, cursor click). Never on every card.
- **Never `transition: all`** — animate explicit props (transform, opacity, clip-path) to avoid layout-thrash jank.

### GSAP / Motion equivalents

```ts
// GSAP
gsap.to(el, { y: 0, opacity: 1, duration: 0.7, ease: "expo.out" });   // == EASE.out
gsap.to(cam, { scale: 0.72, duration: 1.2, ease: "power3.inOut" });   // == EASE.inOut
gsap.to(badge, { scale: 1, duration: 0.5, ease: "back.out(1.7)" });   // == EASE.back

// Motion (Framer Motion) spring for UI state morphs:
const spring = { type: "spring", stiffness: 320, damping: 30, mass: 1 }; // snappy UI
const springSoft = { type: "spring", stiffness: 180, damping: 26 };       // gentle hero
```

### Spring standard values (when using spring instead of bezier)

| Use | stiffness | damping | mass | Feel |
| --- | --- | --- | --- | --- |
| Snappy UI (buttons, chips, toggles) | 320 | 30 | 1 | quick, tiny settle |
| Card / panel entrance | 220 | 26 | 1 | confident, slight overshoot |
| Hero object / camera | 140 | 24 | 1.1 | heavy, cinematic |
| Cursor / pointer | 400 | 35 | 0.8 | responsive, no wobble |

Spring rule: if `damping` is too low it wobbles (toy-like); too high it deadens (stiff). The values above are the safe band.

## 2. Duration Scale (frame-aware)

At 30fps, 1 frame ≈ 33ms; at 60fps, 1 frame ≈ 16.6ms. Keep durations on a scale, not arbitrary:

| Motion | Duration | @30fps | @60fps |
| --- | --- | --- | --- |
| Micro (hover, icon state, toggle) | 0.15–0.25s | 5–8f | 9–15f |
| UI element entrance | 0.4–0.7s | 12–21f | 24–42f |
| Card / panel reveal | 0.6–0.9s | 18–27f | 36–54f |
| Scene transition | 0.8–1.2s | 24–36f | 48–72f |
| Camera push / pull | 1.2–2.0s | 36–60f | 72–120f |
| Hero hold (let viewer read) | 1.5–3.0s | 45–90f | 90–180f |

Rule: **bigger objects move slower.** A full-screen camera move should never be as fast as a chip entrance. This single rule creates depth and weight.

## 3. Stagger Choreography (the silky-list secret)

Nothing professional enters all at once. The "丝滑" feel of list/card reveals is overlapping stagger.

```ts
// Stagger ladder: each item starts before the previous finishes (overlap).
const STAGGER = {
  tight:  0.04,  // 40ms — dense lists, characters in a word
  base:   0.06,  // 60ms — default for cards / rows
  loose:  0.10,  // 100ms — hero items, 3-up feature cards
  scene:  0.15,  // 150ms — staged scene beats
} as const;

// GSAP
gsap.from(".card", {
  y: 24, opacity: 0, duration: 0.7, ease: "expo.out",
  stagger: { each: STAGGER.base, from: "start" }, // try "center" / "edges" for variety
});
```

Stagger rules:

- **Overlap, don't queue.** Item N+1 starts at ~60% of item N's duration, not after it ends. With `each: 0.06` and `duration: 0.7`, items overlap heavily → continuous flow.
- **Direction has meaning.** `from: "start"` for reading order; `from: "center"` for emphasis; `from: "edges"` for converging; `from: "end"` for reverse reveals.
- **Distance + stagger together.** Combine a small `y`/`x` offset (16–32px) with stagger. Pure opacity stagger feels flat.
- **Text:** split by **line or word**, never per-character for CJK (see typography-layout-system.md). Per-character is only for short Latin hero words.

## 4. Velocity Continuity (no hard stops, no teleports)

This is what separates "elements move" from "elements flow."

### 4.1 Follow-through / settle
Elements should not stop dead at their target. Either:
- use `EASE.out` (which decelerates into place), or
- use a spring with the standard damping (settles with a micro-overshoot).

Never use `EASE.in` or `linear` for an *entrance* that ends on screen — it stops abruptly = stiff.

### 4.2 Carried velocity across transitions
When element A exits and element B enters, **match their velocity vectors**:
- If A slides left to exit at high speed, B should enter from the right *already moving* (don't start B from velocity 0).
- Technique: overlap the exit and entrance timelines by 4–8 frames so the eye reads one continuous motion.

```ts
// timeline overlap — B starts 0.15s BEFORE A finishes
tl.to(sceneA, { x: -200, opacity: 0, duration: 0.6, ease: "power3.in" });
tl.from(sceneB, { x: 200, opacity: 0, duration: 0.7, ease: "expo.out" }, "-=0.45");
```

### 4.3 No teleports
Never snap an element's position/scale between frames. If something must "appear," animate it (scale 0.9→1 + fade, 5 frames minimum). A 1-frame jump reads as a glitch and kills the silk.

## 5. The 12 Animation Principles → code mapping

Apply Disney's 12 principles as concrete techniques. The most important for product video:

| Principle | What it buys you | How to apply in code |
| --- | --- | --- |
| **Slow in / slow out** | Everything feels organic | `EASE.out` entrances, `EASE.inOut` transitions. Never linear. |
| **Anticipation** | Action feels intentional | Tiny pull-back before a move (scale 1→0.96→1.1) or `EASE.anticipate`. Use on key hero moments. |
| **Follow-through / overlapping** | Weight & life | Child elements lag parent by 2–4f; trailing elements settle after lead. Stagger = overlapping action. |
| **Squash & stretch** | Energy on fast motion | Subtle scaleY/scaleX (≤6%) on fast pops; cursor click ripple. Keep ENTERPRISE UI subtle. |
| **Secondary action** | Richness | Background reacts to foreground (shadow grows, glow pulses, particles drift) — quiet, never competing. |
| **Arcs** | Natural paths | Cursors and flying elements move on slight curves (motionPath / bezier), not straight lines. |
| **Timing** | Mood | Heavy objects slow, light objects fast (see §2). Mixed timing = depth. |
| **Staging** | Clarity | One focus per beat. Dim/blur everything except the hero of this second. |
| **Exaggeration** | Punch | Counter overshoots target then settles; success check overshoots. `EASE.back`. |
| **Appeal** | Polish | Consistent radius/shadow/spacing tokens; no random glow cards. |

## 6. Camera Rig (treat the whole frame as a camera)

The "丝滑推进/拉远" in launch videos is a virtual camera, not per-element moves. Wrap the scene in a camera layer and animate ONE transform.

```ts
// camera = a wrapper <div> or Remotion <AbsoluteFill> you transform as a unit
const camera = {
  // store rules, not frames
  scale:  (f) => interp(f, [0, 120], [1.0, 0.72], EASE_OUT),
  x:      (f) => interp(f, [0, 120], [-400, 0],   EASE_INOUT),
  y:      (f) => interp(f, [0, 120], [0, -60],    EASE_INOUT),
  // subtle "handheld" life so static shots aren't dead:
  driftX: (f) => Math.sin(f / 40) * 3,
  driftY: (f) => Math.cos(f / 55) * 2,
};
// apply: transform: `translate(${x+driftX}px, ${y+driftY}px) scale(${scale})`
```

Camera rules:
- **One camera move per shot**, at most. Don't pan AND zoom AND rotate simultaneously unless it's a deliberate dramatic beat.
- **Ease camera with `inOut`**, longer duration than element moves (§2).
- **Micro-drift on held shots** (±2–3px sine) so "static" frames feel alive, like a real lens. This is a Cursor/Linear signature.
- **Pull-back to reveal scale** (zoom out from one tile to the wall) — the classic "earn scale" move.

## 7. Rhythm Grid (beat-synced motion)

Launch videos cut on a hidden beat grid. Even music-light product films feel "dynamic" because key moments land on a regular pulse.

- Pick a **BPM** (110–128 is the launch-video sweet spot) or a beat interval (e.g. every 0.5s at 120BPM).
- Snap **major** events (scene cuts, counter landings, big reveals, logo hits) to beat boundaries.
- Let **minor** motion (drift, secondary action) run free.
- For narration-driven videos, the narration word timing is the beat grid instead (see audio-sound-design-and-sync.md).

```ts
const BPM = 120;
const beat = 60 / BPM;            // 0.5s
const onBeat = (n) => n * beat;   // schedule cuts at onBeat(0), onBeat(1)...
```

## 8. Per-shot motion checklist

Before coding a shot, answer:

1. What is the ONE hero object this second? (staging)
2. How does it enter? (`EASE.out`, from where, what offset)
3. What stagger/overlap reveals its parts?
4. Is there secondary action (background/shadow/glow reacting)?
5. How does the camera behave (hold + drift / push / pull)?
6. How does it exit, and does its velocity carry into the next shot?
7. Does any major event land on a beat?

If you can't answer 1, 2, 6 — the shot will look stiff.

## 9. Anti-patterns (instant "cheap" tells)

- `transition: all 0.3s ease` everywhere.
- Linear easing on anything visible.
- Every element fading in at the same time with no stagger.
- Hard stops (no settle/overshoot) on entrances.
- Position/scale teleports between frames.
- Same entrance animation reused on every scene.
- Camera doing 3 things at once.
- Per-character animation on CJK text.
- Overshoot/`back` ease on serious enterprise UI (looks toy-like).
- Full-screen particle backgrounds as the "dynamic" element.

## 10. Quick-start motion module

Drop this into any project as `src/motion/index.ts`:

```ts
export const EASE = {
  out: [0.16, 1, 0.30, 1], inOut: [0.65, 0, 0.35, 1],
  in: [0.55, 0, 1, 0.45], back: [0.34, 1.56, 0.64, 1],
};
export const STAGGER = { tight: 0.04, base: 0.06, loose: 0.10, scene: 0.15 };
export const DUR = { micro: 0.2, ui: 0.55, card: 0.75, scene: 1.0, camera: 1.5, hold: 2.0 };
export const SPRING = {
  ui: { stiffness: 320, damping: 30, mass: 1 },
  card: { stiffness: 220, damping: 26, mass: 1 },
  hero: { stiffness: 140, damping: 24, mass: 1.1 },
};
// frame-based interpolation with cubic-bezier easing (for Remotion/HTML render)
export function interp(f, [f0, f1], [v0, v1], ease = EASE.out) {
  const t = Math.min(1, Math.max(0, (f - f0) / (f1 - f0)));
  return v0 + (v1 - v0) * cubicBezierY(ease, t);
}
// see scripts/bezier.js for cubicBezierY implementation (shared with render pipeline)
```

This module is the shared truth between HTML preview, GSAP timelines, and Remotion render. Keep easing/stagger/duration values in ONE place per project.
