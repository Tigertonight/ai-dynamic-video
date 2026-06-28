# GSAP Integration — Frame-Driven Render-Safe (battle-tested)

GSAP (GreenSock) v3.15.0 vendored into `vendor/`. As of 2025 (Webflow acquisition)
**ALL plugins are free**, including the formerly-paid club plugins
(DrawSVG, MorphSVG, MotionPath, Flip, CustomEase, SplitText, etc).

## Vendored files (vendor/)
- `gsap.min.js` — core (73K), required
- `gsap-DrawSVGPlugin.min.js` — ⭐ stroke draw-on / draw-off (the real one, smoother than dasharray hacks)
- `gsap-MotionPathPlugin.min.js` — ⭐ move element along an SVG path (`align` to path, `autoRotate`)
- `gsap-MorphSVGPlugin.min.js` — ⭐ morph one SVG shape into another (shape A → shape B)
- `gsap-Flip.min.js` — ⭐ FLIP shared-element transitions (element flies from layout A to B)
- `gsap-CustomEase.min.js` — arbitrary cubic-bezier / SVG-path easing curves

## THE ONLY CORRECT RENDER-SAFE HOOKUP

GSAP defaults to its own rAF ticker → will desync from frame-by-frame rendering.
You MUST build a **paused** timeline and seek it every frame from `__setTime`.

```js
gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin, CustomEase, Flip, MorphSVGPlugin);

const tl = gsap.timeline({ paused: true });           // paused = no auto rAF
tl.from('.box', { opacity:0, y:60, scale:0.6, duration:0.7, stagger:0.18, ease:'back.out(1.7)' }, 0.3);
tl.fromTo('#curve', { drawSVG:'0% 0%' }, { drawSVG:'0% 100%', duration:1.6, ease:'power2.inOut' }, 1.2);
tl.to('#dot', { motionPath:{ path:'#curve', align:'#curve', alignOrigin:[0.5,0.5] }, duration:1.8 }, 1.4);

window.__setTime = function(frame, fps){
  const sec = frame/(fps||30);
  tl.time(Math.min(sec, tl.duration()));   // ⚠️ GSAP uses .time(SECONDS), NOT ms
};
```

### Gotchas (memorize)
- `tl.time(sec)` takes **SECONDS** (anime.js `seek()` took **ms** — do not mix them up).
- `paused:true` is mandatory. Forget it → render drift → JUMP frames.
- Clamp to `tl.duration()` to avoid last-frame replay/wrap.
- Position param (3rd arg of `.add/.to/.from`) is absolute timeline seconds — anchor scenes here.
- `from`/`fromTo` set initial state immediately; safe for seek(0).
- Multiple independent scene timelines: build each `gsap.timeline({paused:true})` and seek all
  every frame with their own `t0` offset (`tl.time(clamp(sec - t0, 0, tl.duration()))`).

## GSAP vs anime.js vs bezier.js humanMove — WHICH TO USE

All three are vendored and coexist (read the same `frame`). Pick by capability:

| Need | Use | Why |
|---|---|---|
| Stroke draw-on of a path/line | **GSAP DrawSVGPlugin** | Real percent-based draw, handles any path length, no manual dasharray math |
| Shape A → shape B morph | **GSAP MorphSVGPlugin** | Only GSAP does true SVG morph (anime.js has no equivalent) |
| Element flies between two layout positions | **GSAP Flip** | FLIP shared-element transition, the cinematic "same element across scenes" move |
| Move along an SVG path | GSAP MotionPath **or** anime.js createMotionPath | Both fine; GSAP adds autoRotate/align |
| Multi-element stagger entrance / spring | anime.js stagger+createSpring **or** GSAP stagger+back.out | Either; anime.js grid stagger (`{grid,from:'center'}`) is concise for pixel grids |
| Single human-like cursor/symbol trajectory | **bezier.js humanMove** | Bespoke accel-decel + arc + jitter; neither lib has it |
| Generic timeline orchestration | Either GSAP or anime.js | Don't mix two timeline libs in ONE scene; pick one per scene |

**Rule of thumb**: reach for GSAP when the shot needs **DrawSVG / MorphSVG / Flip**
(its unique strengths). Use anime.js for grid-stagger pixel reveals. Use humanMove for
the single persistent pointer/energy-dot. Never run two competing timeline libs on the
**same** element.

## Template
`templates/gsap-frame-driven/index.html` — verified: DrawSVG + MotionPath + stagger + CustomEase
all seek precisely in the headless render pipeline (4 distinct frames confirmed). Copy it as a
starting point; point the 4 `<script src="../../vendor/gsap*.min.js">` at the vendor files
(adjust relative depth) or copy the vendor files next to your film.html.
