# Seamless Transition Techniques (P1)

Use this when scenes feel like *cuts* instead of one continuous flowing film. This is the arsenal behind the most recognizable launch-video move: an element that **flies across the cut and becomes part of the next scene** (Cursor, Linear, Vercel, Codex, Gemini all live on this). The skill already says "every transition needs a carried object" — this file gives the concrete techniques to build it.

Read alongside `motion-physics-and-timing.md` (velocity continuity §4) and `product-launch-motion-grammar.md`.

## 0. The Core Idea: Shared-Element Continuity

A seamless transition is not a wipe or fade. It is: **one object exists in both scenes, and you animate it from its position/size in scene A to its position/size in scene B.** The viewer's eye locks onto it and the cut disappears.

Hierarchy of transition quality (worst → best):

```text
hard cut → crossfade → wipe/mask reveal → matched-motion cut → shared-element (FLIP) → morph
```

Aim for the bottom three on every important beat.

## 1. FLIP — the workhorse (First, Last, Invert, Play)

FLIP animates an element between two completely different layouts/scenes with GPU-cheap transforms. This is THE technique for "the prompt card becomes the toolbar," "the small tile becomes the full editor," "the logo becomes the app icon."

How it works:
1. **First** — record the element's bounding box in scene A.
2. **Last** — move it to its scene-B position (in the DOM/layout), record new box.
3. **Invert** — apply a transform that makes it *look* like it's still at the First position.
4. **Play** — animate the transform to identity. It glides from A to B.

### GSAP Flip plugin (easiest)

```ts
import { Flip } from "gsap/Flip";
gsap.registerPlugin(Flip);

const state = Flip.getState(".hero-card");   // FIRST
moveCardIntoNextScene();                      // change DOM/class → LAST
Flip.from(state, {                            // INVERT + PLAY
  duration: 0.9,
  ease: "power3.inOut",        // EASE.inOut from motion system
  absolute: true,
  scale: true,                 // animate size change, not just position
  // for shared element across scenes, the same node must persist
});
```

### Manual FLIP (no plugin, works in Remotion frame-render too)

```ts
function flip(node, fromRect, toRect, t /* 0..1 eased */) {
  const dx = (fromRect.x - toRect.x) * (1 - t);
  const dy = (fromRect.y - toRect.y) * (1 - t);
  const sx = lerp(fromRect.w / toRect.w, 1, t);
  const sy = lerp(fromRect.h / toRect.h, 1, t);
  node.style.transformOrigin = "top left";
  node.style.transform = `translate(${dx}px,${dy}px) scale(${sx},${sy})`;
}
```

FLIP rules:
- The element must be the **same node** in both states (shared element). If it can't be, use two clones and crossfade them at the matched position.
- Animate `transform` only (translate/scale) — never width/height/top/left (those cause layout jank).
- Pair with `EASE.inOut` and a duration in the scene-transition band (0.8–1.2s).
- For text that changes size, scale the container, not the font-size, to keep it crisp; or use FLIP with `simple: true`.

## 2. Morph — shape A continuously becomes shape B

When the carried object should *change form* (logo → icon → loader → checkmark, or one SVG path → another), use path morphing.

### SVG path morph (GSAP MorphSVG, or Flubber for free)

```ts
// Flubber (free, MIT): interpolate between two SVG path "d" strings
import { interpolate } from "flubber";
const morph = interpolate(pathA_d, pathB_d, { maxSegmentLength: 2 });
// in frame loop: pathEl.setAttribute("d", morph(easedT));
```

```ts
// GSAP MorphSVG (premium plugin)
gsap.to("#shape", { morphSVG: "#targetShape", duration: 1, ease: "power2.inOut" });
```

Morph rules:
- Works best between shapes with **similar visual mass**; wildly different shapes look gooey.
- Recolor/restyle during the morph for extra polish (logo color → brand accent).
- Great for: brand mark forming from UI elements, status icon transitions (queued→generating→done), number/glyph morphs.
- Keep morphs ≤1.2s; longer reads as slow.

## 3. Mask / clip-path reveals (cut without crossfade)

Reveal scene B *through* a shape rather than fading. Far more premium than opacity crossfade.

```css
/* wipe reveal */
.scene-b { clip-path: inset(0 100% 0 0); }         /* hidden */
/* animate to: */ clip-path: inset(0 0 0 0);       /* revealed L→R */

/* circular reveal from the cursor / a button (Material-style) */
clip-path: circle(0% at var(--x) var(--y));  →  circle(150% at var(--x) var(--y));

/* diagonal / shaped wipe */
clip-path: polygon(0 0, 0 0, 0 100%, 0 100%);  →  polygon(0 0, 100% 0, 100% 100%, 0 100%);
```

Reveal rules:
- Anchor the reveal origin to a **semantic point** (the cursor that just clicked, the button pressed, the element that triggered the change). A reveal from nowhere is just a fancy fade.
- Ease with `EASE.inOut`, 0.6–1.0s.
- Combine with a carried element on top for the strongest effect (element flies while B wipes in behind it).

## 4. Matched-motion cut (cheap but powerful)

No shared node, but the **motion direction and speed match** across the cut, so the eye reads continuity.

- Scene A: element exits sliding left at velocity V.
- Hard cut.
- Scene B: a different element enters from the right at the *same* velocity V, decelerating with `EASE.out`.

The brain stitches them. Overlap the timelines 4–8 frames (see motion-physics §4.2). This is how you fake shared-element continuity when the assets differ.

## 5. Camera-driven transitions (move the lens, not the scene)

Sometimes the best transition is the camera traveling between two regions of one big canvas (no cut at all). Build scenes side-by-side in a large world and pan/zoom the camera between them.

```text
[ scene A region ] ---- camera pans/zooms ----> [ scene B region ]
```

- This gives the "infinite canvas" feel (FigJam / Cursor agent / Perplexity-style).
- Use the camera rig from motion-physics §6.
- The transition object is implicit: it's the world itself.
- Best for: showing relationship between two product surfaces, zooming from detail to overview, "everything lives in one space."

## 6. Transition recipe table

| From → To | Best technique | Carried object |
| --- | --- | --- |
| Prompt card → generated artifact | FLIP + mask reveal | the prompt card itself |
| Small tile → full editor | FLIP (scale up) | the tile becomes the editor canvas |
| Logo → product UI | morph + scale | the logo mark |
| Feature A → feature B (same shell) | matched-motion + camera drift | the persistent product shell |
| Detail → overview (wall) | camera pull-back | the world canvas |
| Status: queued → done | morph (icon path) | the status chip |
| Scene → scene (different) | matched-motion cut | velocity vector |
| Click → new view | circular clip-path reveal from cursor | the cursor |
| Section → section (narrative) | mask wipe + carried headline word | a shared word/number |

## 7. Implementation libraries (route by need)

| Need | First choice | Backup |
| --- | --- | --- |
| Layout/scene FLIP | GSAP Flip plugin | manual FLIP function (§1) |
| SVG path morph | Flubber (free) | GSAP MorphSVG (premium) |
| Mask/clip reveal | CSS clip-path + GSAP | SVG `<clipPath>` animation |
| Camera world | transform on wrapper + interp | React Three Fiber for 3D world |
| React shared element | Motion `layoutId` / `<AnimatePresence>` | manual FLIP |
| Page-route transitions (captured site) | Barba.js / Swup | View Transitions API |

### Motion (Framer Motion) shared element — almost free

```tsx
// Same layoutId in two states → Motion auto-FLIPs between them.
<motion.div layoutId="hero" />   // scene A
<motion.div layoutId="hero" />   // scene B — Motion animates the transition
```

### Native View Transitions API (modern Chrome — usable since you render in Chrome)

```js
document.startViewTransition(() => updateDOMToSceneB());
// + CSS: ::view-transition-old/new(root) { animation-duration: .6s; }
// name shared elements: style="view-transition-name: hero" in both states
```
Since the render pipeline runs in headless Chrome 148, the View Transitions API is available and is the lowest-effort shared-element transition for HTML compositions. Drive it via `__setTime`-style state changes.

## 8. Transition QA

A transition passes if:
- You can name the carried object (or the matched velocity vector).
- There is no opacity-only crossfade on a *major* beat.
- No element teleports; size changes are animated, not snapped.
- The transition duration sits in the 0.6–1.2s band and uses `EASE.inOut`.
- Pausing on the mid-transition frame still shows a legible, intentional composition (not a muddy double-exposure).

## 9. Anti-patterns

- Crossfading two full scenes (looks like a slideshow).
- Animating `width/height/top/left` for FLIP (janky) instead of `transform`.
- Morphing between shapes with totally different mass (gooey mess).
- Reveal origin disconnected from any trigger (meaningless wipe).
- Camera move AND hard cut at the same instant (pick one).
- A "carried object" that's actually two different things faded over each other at mismatched positions.
