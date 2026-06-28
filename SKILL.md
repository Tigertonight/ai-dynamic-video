---
name: ai-dynamic-video
description: Build AI-assisted dynamic videos of TWO types — (A) 科普/解说/原理 explainer films (SVG vector diagrams, fixed camera, narrative spine) and (B) 产品发布/介绍 product promo films (real product UI, cinematic camera, shared-element transitions). Use when the user asks to create, analyze, rewrite, or improve promotional/launch/product-intro videos, AI+design-tool videos, web-coded videos, UI motion demos, concept/how-it-works/mechanism explainers, architecture or process-flow animations, or to turn a script/storyboard into video-ready assets and dynamic HTML/JS animation. Pick the film type first (see Step 0).
---

# AI Dynamic Video

Use this skill to turn product-video ideas into high-quality, code-driven promotional videos. Do not jump straight from script to animation code. Follow the production chain:

## Step 0 — Pick the FILM TYPE first (这是开工第一步，决定走哪套模板)

This skill produces two structurally different kinds of film. **Decide which one BEFORE writing anything** —
they share the render engine (`render-frames.mjs` → `encode.sh`, frame-driven `window.__setTime`,
anime.js + GSAP vendored) but have **opposite narrative, visual, motion, and delivery instincts**. Picking
wrong = building a product film with explainer instincts (static cards fading in) or an explainer with
product-promo instincts (real UI + shared-element transitions on a concept diagram). Both read as "off".

| | **Type A — 科普 / 解说 / 原理片 (Explainer)** | **Type B — 产品发布 / 介绍片 (Product Promo)** |
|---|---|---|
| **When** | how-X-works, concept/mechanism, process flows, architecture explainers, abstract ideas. No real product UI to show. | real product with a live site/UI/brand: launch film, product intro, feature demo, AI-tool promo. |
| **Subject** | hand-built **SVG vector diagrams** (nodes, lines, tokens, charts) | the **real product UI** (real routes/components/tokens/screenshots) |
| **Camera** | **fixed camera** — animate the entity, never pan/zoom the frame | **cinematic virtual camera** — pans/zooms/dolly across an infinite canvas is核心魅力 |
| **Narrative** | **narrative spine** hook→reveal→callback + per-段 四步 (问题→解法→举例→点题) | **workflow/story** through the product; one beat = one feature moment, product objects ARE the structure |
| **Motion soul** |核心机制段必须把抽象动词**演成可见过程** (token flies, bar shrinks, 切片下发) | **shared-element / FLIP transitions** ("element flies across the cut"), human cursor, real UI micro-interactions |
| **Transitions** | clean opacity cross-fades between fixed scenes | matched-motion / carried-object cuts (never bare scene cuts) |
| **Visual base** | dark cinematic + Stripe-style glass cards + ambient micro-motion | the product's OWN extracted design tokens / fonts / brand-motion (NOT invented elements) |
| **Generator** | single `gen.py` + scene-key (`ORDER`/`DUR_S`) → never hand-edit `film.html` | HyperFrames / scene-component composition from the product UI foundation |
| **Read FIRST** | `references/explainer-vector-film-and-debug.md` | `references/field-lessons-production-pitfalls.md` |
| **Then route to** | narrative-spine + subtitle 四步 + MG process-animation + Debug Playbook D1-D11 + §7 PM-eye pass | product-launch-motion-grammar + product-ui-foundation + portfolio-shot-language + seamless-transitions + silky motion |
| **Default length** | pace by subtitle/TTS line durations (~100-120s typical) | ~90s for launch films |
| **Memory keys** | `feedback_explainer_*` (narrative_storyline_first, subtitle_four_step_model, mg_process_animation, subject_animation_over_camera, entry_opacity_initial_hide, pacing_*) | `feedback_extract_real_design_language`, `feedback_product_video_dual_line_narrative`, `feedback_cinematic_motion_grammar_over_ppt`, `feedback_component_first_before_motion` |

**Type C — Hybrid / 交织片**: many real films interleave (a product promo with a concept-explainer interlude,
or an explainer that drops into a real-UI demo). When that happens, **build each segment as its native type**
(explainer segments fixed-camera SVG; product segments real-UI + camera), and keep ONE consistent typography +
color + audio spine across both. Do not force one type's grammar onto the other's segments. (See memory
`feedback_promo_material_dichotomy`: ask "片型?" before requesting materials — concept片要故事板+扁平符号,
产品演示片要真实UI+token+文案.)

> After picking the type, follow the shared production chain below, but always defer to the type's
> "Read FIRST" reference for narrative/visual/motion/delivery specifics where they differ.

---

The shared production chain (both types):

```text
product evidence / source material
-> script reference
-> promo outline / storyboard
-> element blueprint
-> product UI foundation
-> static hero frames
-> motion assembly
-> audio / narration plan
-> keyframe QA
-> video/frame output
```

## Core Workflow

1. **Read or create the script reference.** Identify the concept, visual metaphor, timed beats, voiceover, on-screen proof, and required product evidence.
2. **Create the promo outline / storyboard.** Split beats by meaning, proof, and information density. The outline should describe what must be understood and shown, not prescribe detailed CSS animations.
3. **Create the element blueprint.** List screenshots, UI layers, cards, icons, counters, cursors, paths, audio cues, and generated assets needed for each beat.
4. **Build or inspect the product UI foundation.** If product code/screenshots exist, use real routes, components, tokens, and UI states. If not, create a conservative system UI skeleton before adding cinematic effects.
5. **Build static hero frames first.** Each beat needs a still frame that already works before animation.
6. **Assemble motion second.** Connect objects between hero frames. Every transition needs a carried object, not just a scene cut.
7. **Plan audio / narration.** For voiceover-driven videos, make narration or audio cue files the timing truth. For music-driven product films, create a sound-design timeline with scene accents before final render.
8. **QA by pausing every 2 seconds.** Each frame should show a clear product view, primary object, action, and proof.
9. **Render or export.** Use the project’s available video stack. If direct MP4 rendering is unavailable, export frame sequences and document the encoding path.

When the user provides product logo, brand assets, frontend code, backend code, screenshots, or a live product and asks for a polished product introduction video, first produce the time-coded design script. Do not write HyperFrames composition HTML until the script reference, element blueprint, visual identity, and static hero-frame plan exist.

## Borrowed Protocol From `web-video-presentation`

When a product promo needs narration, educational pacing, or a web-coded video surface, adopt these rules from `web-video-presentation`:

- **Script and outline are separate.** The script decides spoken rhythm and meaning; the outline decides beat structure, screen content, and information density.
- **Outline does not lock animation.** Do not write exact animation techniques, CSS properties, milliseconds, or keyframes in the outline. Leave the motion choice to the implementation stage after each beat's main relationship is understood.
- **Use checkpoints for risk.** After script/outline/static-frame planning, pause or explicitly record the aligned choices: script, storyboard/outline, visual theme, real assets, and development mode.
- **First scene is the anchor.** The first implemented scene must be complete enough to validate visual language, typography, proof density, and motion grammar before scaling to the rest of the film.
- **One beat, one focus.** Avoid showing an entire list or feature set at once. If the narration or product story says first/second/third, each item needs its own revealed moment.
- **Use a truth source for audio timing.** For narration videos, keep a narration list or audio segment manifest as the source of step timing. For music-only videos, keep an audio cue timeline.
- **Self-check before reporting.** Script, outline/storyboard, scene implementation, audio, QA frames, and final render must be checked against explicit criteria; fix failures before handing off.
- **No AI-flavored filler.** Avoid purple-blue gradients, fake logos/data, emoji icons, random glowing cards, and the same entrance animation on every scene.

## Field Lessons (read FIRST when the film uses a real product's brand/UI)

Before anything else, if you are making a promo for a **real product with a live site**, read
`references/field-lessons-production-pitfalls.md`. It captures battle-tested failures that each cost a full
rebuild: (0) **start from the product's OWN extracted design tokens / fonts / copy / brand-motion assets, not your guess** — this is the single most common reason a promo gets rejected as "just generic elements";
(1) **localize web fonts to woff2** or the sandbox renders tofu/fallback; (2) **human pointer motion** (accel→decel→overshoot→curve→jitter, ~0.6–0.8s, never linear); (3) a single through-symbol should **persist, never coexist with a real cursor** (hand off in ≤0.2s); (4) **edge-fringe cleanup** for cut-out/sprite assets (opaque-but-dirty green/black halos); (5) gate preview loop to `?preview=1`; (6) inline-SVG icons only; (7) sprite/per-frame content legitimately raises QA meanΔ — judge by JUMPS/FREEZES=0; (8) deliver a web player page, not a raw mp4/sandbox path; (9) render big films in background+poll; (10) default ~90s for launch films.

## Explainer / Vector Film (read FIRST for 科普/解说/原理动画, NOT product-UI promos)

If the film is a **concept/how-it-works explainer made of SVG vector diagrams** (optics, process flows,
"how X works"), the rules differ from product promos — and there is a hard-won **debug playbook**. Read
`references/explainer-vector-film-and-debug.md` BEFORE writing the generator, and re-read its Debug Playbook
the instant any symptom appears. Highlights: **fixed camera** (animate the entity, never pan the frame);
**narrative spine** (hook→reveal→callback) is the 6.5→8 lever; one Python **generator** (`gen.py`) is the
only edit surface (never hand-edit the built `film.html`); **scene-key driven** order/duration so reorder is
trivial. Top one-shot-avoidable bugs: **(D1)** SVG transform must be GSAP, never anime.js (jitters under
seek); **(D2)** draw-on lines must be hidden in HTML (`stroke-dasharray="0 N"` or `visibility:hidden`), not
only by JS, or they flash on load; **(D3)** stray motion-path particle stranded in a corner → drive in
`ambient()` + force opacity 0 at segment end; **(D6)** kill "冻死/static" stretches with an `ambient(sec)`
trig micro-motion layer every frame; **(D7)** subtitle pacing = give each line a display duration first,
let segment length follow (don't cram lines into a fixed segment).

## Silky / Dynamic Motion (read first for launch-grade feel)

If the goal is the "丝滑、有动感" quality of Cursor / Linear / Vercel / Codex / Copilot / Gemini / Claude launch films, the storyboard alone is NOT enough. That quality lives in four layers — read these before writing animation code:

1. **Motion physics & timing** → `references/motion-physics-and-timing.md` (P0, most important). Shared easing tokens, stagger choreography, velocity continuity, camera rig, beat grid, the 12 animation principles as code. This is the single biggest lever for "silky vs dynamic-PPT."
2. **Seamless transitions** → `references/seamless-transition-techniques.md`. FLIP / shared-element, SVG morph, clip-path reveals, matched-motion cuts, camera-driven transitions — the "element flies across the cut" signature move.
3. **Audio & sound design** → `references/audio-sound-design-and-sync.md`. SFX vocabulary, pre-trigger trick, beat-sync, narration-as-timing-truth, ffmpeg mixing. Half of "动感" is heard.
4. **Real render & QA pipeline** → see "Render Pipeline" below + `scripts/`. Deterministic frame render → encode → automated smoothness/contact-sheet QA.

Default rule: never ship `transition: all ... ease`, linear easing, zero-stagger group entrances, or hard-stop entrances. Use the project easing/stagger/duration tokens from the motion-physics file.

**Motion engine — anime.js is vendored and render-safe.** For declarative scene choreography (timeline orchestration, staggered entrances, SVG line-draw / shape morph / motion-path, springs), prefer anime.js v4 (vendored in `vendor/`, verified inside the frame-render pipeline) over hand-stepping dozens of elements. Read `references/animejs-integration.md`. The one rule: build the timeline with `autoplay:false` and `tl.seek(frame/fps*1000)` from `window.__setTime` so renders stay deterministic. Keep `scripts/bezier.js` `humanMove` for the single pointer/through-symbol path (no anime.js equivalent); the two coexist on the same per-frame `frame`.

**Motion engine — GSAP is also vendored and render-safe.** GSAP v3.15 (core + DrawSVG / MotionPath / MorphSVG / Flip / CustomEase, all free since 2025) is in `vendor/`, verified inside the frame-render pipeline. Reach for GSAP when a shot needs its **unique strengths**: real DrawSVG stroke draw-on, true SVG **MorphSVG** shape morphing, or **Flip** shared-element transitions (an element flying between two layout positions — the cinematic "same element across scenes" move). Read `references/gsap-integration.md`. The one rule: build a **paused** timeline (`gsap.timeline({paused:true})`) and seek with `tl.time(frame/fps)` from `window.__setTime` — note GSAP uses **seconds** (`.time(sec)`), anime.js uses **ms** (`.seek(ms)`); don't mix them. Never run two competing timeline libs on the **same** element/scene; pick one engine per scene.

## Render Pipeline (executable, no hand-waving)

This skill ships a working, sandbox-verified render+QA toolchain in `scripts/`:

```text
HTML/GSAP composition (exposes window.__setTime(frame,fps) or __seek(seconds), __duration)
  -> scripts/render-frames.mjs   # deterministic per-frame screenshots (Playwright OR system Chrome via CDP)
  -> scripts/encode.sh           # frames (+optional audio) -> H.264 MP4 (CRF17, faststart) [+GIF with GIF=1]
  -> scripts/qa-contact-sheet.mjs       # thumbnail grid every N seconds (the "pause every 2s" QA, automated)
  -> scripts/qa-motion-smoothness.mjs   # per-frame pixel-diff: flags JUMP/FREEZE/STUTTER, grades A–D
```

Setup / usage:

- ffmpeg: run `scripts/setup-ffmpeg.sh` once (installs a static ffmpeg to `~/.openclaw/workspace/.bin/ffmpeg`; the scripts auto-find it). Or set `$FFMPEG`.
- Renderer deps: Playwright is preferred; if unavailable it falls back to a **system Chrome** (`/usr/bin/google-chrome`) over CDP, which needs `ws` (`pnpm add ws`). For exact-diff QA, `pnpm add pngjs` (otherwise it uses an ffmpeg scene-score fallback).
- The composition's animation must be **frame-driven** (a `window.__setTime(frame, fps)` hook that sets the scene to an exact frame), not real-time, so renders are reproducible. See `templates/render-html-starter/`.
- Shared easing solver: `scripts/bezier.js` (same curves as the motion-physics file) so preview == render == export.

Example end-to-end:

```bash
node scripts/render-frames.mjs --html ./index.html --out ./frames --fps 30 --duration 20 --width 1920 --height 1080
FFMPEG=~/.openclaw/workspace/.bin/ffmpeg bash scripts/encode.sh ./frames final.mp4 30 ./assets/audio/mix.wav
node scripts/qa-motion-smoothness.mjs --frames ./frames --json qa/motion.json
node scripts/qa-contact-sheet.mjs --in final.mp4 --out qa/contact.png --interval 2 --cols 6
```

Do not report a video as done until the smoothness grade is acceptable (A/B) and the contact sheet reads cleanly.

## Non-Negotiable Rules

- Do not make page tours when the product story should be a workflow.
- Do not use large explanatory headlines as the main structure; use product objects as the structure.
- Do not start from abstract promo panels when a system UI is required. Build the recognizable product interface first.
- Do not animate invented UI before checking real product screenshots or source evidence.
- Do not treat WebGL, Lottie, Rive, Magic UI, or Aceternity effects as substitutes for a clear product route, workflow, and proof object.
- Do not show a community/gallery wall before one artifact has been understood.
- Treat cursor movement, card generation, counters, and red/path continuity as semantic actions, not decoration.
- End dense UI videos with a quiet brand memory.
- Use a typography/layout system before animation. Chinese-heavy videos must define CJK title fonts, line heights, max widths, and data label sizes; do not improvise per-scene typography.
- For list or multi-feature scenes, reveal one item per beat or step; do not dump the full list at once.
- If audio or voiceover exists, do not render final video until visual motion fits within the spoken/audio beat timing.
- Do not report a scene/video as done until QA images, video metadata, and missing asset notes have been checked.

## Reference Routing

**First: confirm the film type from Step 0 (A Explainer / B Product Promo / C Hybrid).** The references
below are grouped by which type needs them — read your type's P0 first, then pull others as needed.

Read these references as needed:

— **Type B (Product Promo) P0** —

- **Field lessons / production pitfalls (P0, read when promoting a REAL product):** Read `references/field-lessons-production-pitfalls.md` before building a promo for a real product with a live site, and before reporting any film "done". Covers extracting the product's own design tokens/fonts/copy/brand-motion (vs inventing elements), web-font localization for sandbox render, human pointer motion, single persistent through-symbol, cut-out edge-fringe cleanup, preview-loop gating, SVG-only icons, sprite QA expectations, web-player delivery, and background rendering.
— **Type A (Explainer) P0** —
- **Explainer / vector film & debug playbook (P0, read for 科普/解说/原理动画 NON-product-UI films):** Read `references/explainer-vector-film-and-debug.md` when building a concept/how-it-works explainer made of hand-built SVG diagrams (optics, process flows, mechanism explainers), and before reporting one "done". Covers fixed-camera discipline, narrative spine (hook→reveal→callback) as the 6.5→8 quality lever, the single `gen.py` generator + scene-key architecture (reorder/re-pace safely, never hand-edit `film.html`), PIL spot-check QA without watching video, incremental `--start/--end` re-render, an 11-entry **Debug Playbook** (D1 SVG-transform-must-be-GSAP, D2 draw-on-line flash-on-load, D3 stray motion-path particle, D4 one-shot keyframe via ambient, D5 anime ignoring GSAP CustomEase, D6 ambient kills static/冻死, D7 subtitle pacing from line-duration-first, D8 CJK nowrap, D9 poll≠render killed, D10 ffmpeg path, D11 "make-it-static"→check entry-anim first + strip-method to locate motion), and — most important for cutting review re-spins — a **§7 "PM-eye" pre-preview visual pass (V1-V9: alignment, font consistency, readable size, no premature reveal, no meaningless motion, hero-on-at-start, fill big cards, subtitle pacing, CJK nowrap)** to self-run on abstract frames BEFORE sending preview #1.

— **Shared by both types (motion engines, audio, typography, QA)** —
- **Motion physics & timing (P0, silky feel):** Read `references/motion-physics-and-timing.md` whenever the video must feel smooth/fluid/dynamic, when motion looks stiff or like a "dynamic PPT", or before writing ANY animation code. Defines easing tokens, stagger, velocity continuity, camera rig, beat grid, 12 principles → code.
- **Motion physics & timing (P0, silky feel):** Read `references/motion-physics-and-timing.md` whenever the video must feel smooth/fluid/dynamic, when motion looks stiff or like a "dynamic PPT", or before writing ANY animation code. Defines easing tokens, stagger, velocity continuity, camera rig, beat grid, 12 principles → code.
- **anime.js integration (motion engine):** Read `references/animejs-integration.md` when choreographing multi-element scenes (timeline, staggered entrances, SVG line-draw/morph/motion-path, springs) — anime.js v4 is vendored in `vendor/` and verified render-safe. The key rule is `autoplay:false` + `tl.seek()` driven by `window.__setTime`. Template: `templates/anime-frame-driven/`.
- **GSAP integration (motion engine):** Read `references/gsap-integration.md` when a shot needs DrawSVG stroke draw-on, MorphSVG shape morphing, or Flip shared-element transitions — GSAP v3.15 (core + DrawSVG/MotionPath/MorphSVG/Flip/CustomEase, all free) is vendored in `vendor/` and verified render-safe. The key rule is `gsap.timeline({paused:true})` + `tl.time(frame/fps)` (SECONDS, not ms) driven by `window.__setTime`. Template: `templates/gsap-frame-driven/`. Use GSAP for its unique strengths (DrawSVG/MorphSVG/Flip); use anime.js for grid-stagger reveals; never mix two timeline libs on one scene.
- **transitions.dev CSS micro-transitions:** Read `references/transitions-dev-integration.md` when a shot mocks a real product UI doing a micro-interaction (counter ticking, badge pop, status pill swap, modal/dropdown open, tab slide, skeleton→content reveal, success check, tooltip, accordion, card tilt, error shake). 21 portable framework-free CSS transitions vendored under `references/transitions-dev/` (with `_root.css` tokens + per-transition files + upstream decision rules). In `?preview=1` live mode use the CSS verbatim; in the deterministic mp4 render, lift the tuned distance/scale/blur/easing values into a seeked GSAP/anime timeline (raw CSS `transition`/loop `@keyframes` do NOT tween across seeked frames).
- **Seamless transitions:** Read `references/seamless-transition-techniques.md` when scenes feel like cuts instead of one flowing film, or when you need shared-element / FLIP / morph / clip-path / camera-driven transitions (the "element flies across the cut" move).
- **Audio, sound design & sync:** Read `references/audio-sound-design-and-sync.md` when the video needs sound (SFX/music/VO), beat-synced motion, narration timing as truth source, TTS, or ffmpeg audio mixing.

— **Type B (Product Promo) supporting refs** —
- **Cowork AI flywheel promo:** Read `references/cowork-ai-flywheel-promo.md` when building or analyzing Cowork-style videos, or when the task involves "one account -> creation -> community -> school/learning loop".
- **Product launch motion grammar:** Read `references/product-launch-motion-grammar.md` when building or analyzing advanced product launch videos, AI design-tool videos, Claude Design-style videos, or when the task asks for visual language, shot design, motion grammar, or video framework thinking.
- **Portfolio shot language:** Read `references/portfolio-shot-language-design.md` when the task asks for brand/product promo quality, portfolio-style shot language, design logic, frame-by-frame learning, or when a demo feels like effects without a real product workflow.
- **Product code to HyperFrames:** Read `references/product-code-to-hyperframes-delivery.md` when the user provides brand/logo/product code and expects a premium product introduction video implemented with HyperFrames.
- **Product UI foundation:** Read `references/product-ui-foundation-for-video.md` when the current video feels confusing, when generated pages look weak, when viewers cannot understand the interface, or before turning real frontend code/screenshots into a product promo video.
- **Typography and layout:** Read `references/typography-layout-system.md` when text layout, Chinese/English mixed typography, line breaks, font choice, or UI label hierarchy affects video quality.
- **Component and motion ammo:** Read `references/video-component-motion-library-ammo.md` when a video feels low-quality because it lacks production-grade UI primitives, animation engines, 3D/WebGL components, precomposed motion assets, or video-rendering infrastructure.
- **Remotion product promo backend:** Read `references/remotion-product-promo-backend.md` when the user expects a production-grade React-coded video, 60fps final render, captions, reusable scene components, narration/audio sync, or when a project should graduate from HTML/GSAP prototype to maintainable video code.
- **General promo analysis:** Read `references/promotional-video-analysis-method.md` for the analysis method.
- **Capability plan:** Read `references/ai-video-generation-capability-plan.md` for project output structure and quality bar.
- **Reference studies:** Read `references/cross-reference-patterns.md` when comparing against Claude Design, Notion Custom Agents, Perplexity Computer, or similar AI product launch videos.
- **Web video presentation integration:** Read `references/web-video-presentation-integration.md` when the task involves narration, article/script-to-video conversion, click/step-driven web video, audio synthesis, recording workflow, or when improving this skill's production discipline.

## Output Expectations

For a new video project, produce:

- `script-reference.md`
- `outline.md` or `storyboard.md` with beat/step information density
- `element-blueprint.md`
- `product-ui-foundation.md` or a documented frontend route/component capture plan
- `DESIGN.md` or `visual-language.md`
- `motion-assembly-plan.md`
- static hero frames or keyframe screenshots
- `audio-design.md`, `narration.md`, or an audio segment/cue manifest when sound is part of the delivery
- animated source code
- QA notes
- rendered video or frame export path
- `DELIVERY-AUDIT.md` for final handoff when the user expects an end-to-end finished video
- `qa/contact.png` (automated contact sheet, every 2s)
- `qa/motion.json` (smoothness grade + JUMP/FREEZE/STUTTER issue list)
- `audio/cues.ts` (sound-cue manifest, when audio is part of the delivery)

If the current output feels like a dynamic PPT, stop and return to the script reference and element blueprint before writing more animation code.

If the motion feels stiff or choppy, read `references/motion-physics-and-timing.md` before touching any animation code. If the contact-sheet shows hard cuts or teleporting elements, read `references/seamless-transition-techniques.md`. If smoothness grade is C or D, run the motion QA report, identify JUMP frames, and fix easing/teleports before delivery.
