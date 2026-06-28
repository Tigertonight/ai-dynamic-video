# anime.js Integration (frame-driven, render-safe)

[anime.js](https://animejs.com/) v4 is vendored in this skill and **verified to work inside our
deterministic frame-render pipeline**. Use it to get launch-grade motion without hand-writing every
easing/stagger/path by hand. It does NOT replace the storyboard discipline — it's the motion engine
under it.

> Vendored: `vendor/anime.umd.min.js` (browser `<script>`, exposes `window.anime`) and
> `vendor/anime.esm.min.js` (ESM). ~116KB. Source/docs copy: `vendor/package/`.
> Working template: `templates/anime-frame-driven/index.html` (tested: stagger + SVG drawable + motion).

---

## The one rule that makes it render-safe: seek, don't autoplay

Our renderer drives the scene with `window.__setTime(frame, fps)` so every frame is reproducible.
anime.js is real-time (rAF) by default — that would desync the render. **Fix: build the timeline with
`autoplay:false` and `seek()` it from `__setTime`.**

```js
const { createTimeline, stagger, svg, createSpring } = window.anime;

const tl = createTimeline({ autoplay:false });   // <-- never autoplay for render
tl.add('.box', { opacity:[0,1], translateY:[40,0], scale:[0.7,1],
                 duration:700, ease:'out(3)', delay:stagger(180) }, 300)
  .add('.dot', { opacity:[0,1], translateX:[0,860], duration:1600, ease:'inOutQuad' }, 1400)
  .add(svg.createDrawable('#line'), { draw:['0 0','0 1'], duration:1400 }, 1600);

const totalMs = tl.duration;
window.__duration = DURATION;            // seconds
window.__ready    = true;
window.__setTime  = (frame, fps) => tl.seek(Math.min(frame/(fps||30)*1000, totalMs));  // ms, EXACT

if(/[?&]preview/.test(location.search)) tl.play();   // live preview only
else window.__setTime(0, 30);                         // render starts at frame 0
```

That's it — `render-frames.mjs` → `encode.sh` → `qa-motion-smoothness.mjs` all work unchanged.

---

## Which anime.js modules to use (and which to ignore)

| Module | Use for in a promo film | Verdict |
|---|---|---|
| **Timeline** (`createTimeline`, time positions `'<'`, `'+=200'`) | orchestrate multi-scene sequences instead of scattered `animScN(f)` | ⭐ core |
| **Stagger** (`stagger(180, {from:'center', grid:[x,y]})`) | one-per-beat list/node entrances, grid ripple | ⭐ core |
| **SVG** (`createDrawable` line-draw, `morphTo` shape morph, `createMotionPath` follow-path) | connector draw-on, icon morphs, energy-point flying an arc | ⭐ core |
| **Spring** (`createSpring({stiffness,damping})`) | natural overshoot/settle, bouncy card/press | ⭐ great |
| Built-in easings (`out(3)`, `inOutExpo`, `inOut(3)` …) | richer curves than hand-rolled bezier | ✅ |
| **three.js adapter** (`vendor/package/dist/modules/adapters/three/`) | drive real 3D objects if a scene uses three.js | ✅ advanced |
| ScrollObserver / Draggable / Scope (media queries) | scroll/drag/responsive — **not used in frame-render films** | ❌ skip |

## When to reach for anime.js vs the skill's own `bezier.js`

- **`scripts/bezier.js`** (`EASE`, `interp`, `humanMove`): keep using for the **single through-symbol /
  pointer** path math and any value you compute per-frame yourself. `humanMove` (human pointer arc +
  overshoot + jitter) has no direct anime.js equivalent — keep it.
- **anime.js**: use for **declarative scene choreography** — many elements, staggered, with a timeline
  and rich easings/SVG. Cleaner than hand-stepping dozens of elements in one `animSc(f)`.
- They coexist: drive anime timeline via `seek()` for the scene, and still compute the through-symbol
  position with `humanMove` each frame. Both read the same `frame` from `__setTime`.

## Gotchas (carry over from field lessons)

- `autoplay:false` is mandatory for render; forgetting it = drifting/duplicated frames → QA JUMP.
- `tl.seek(ms)` takes **milliseconds**; `__setTime` gives frames → convert with `frame/fps*1000`.
- Clamp seek to `tl.duration` so the last frames hold the final pose (no wrap/replay).
- anime.js animates inline styles; still localize fonts (§1 of field lessons) and keep icons inline-SVG.
- Sprite/per-frame art still raises QA meanΔ — judge by JUMPS/FREEZES=0, not meanΔ.
