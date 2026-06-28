# ai-dynamic-video scripts

Sandbox-verified render + QA toolchain. Turns a frame-driven HTML/GSAP composition into a delivery-grade MP4, with automated motion QA. All scripts auto-locate ffmpeg (system → `~/.openclaw/workspace/.bin/ffmpeg` → `/tmp/ffmpeg-*-static/ffmpeg`).

## Files

| Script | What it does |
| --- | --- |
| `setup-ffmpeg.sh` | Install a static ffmpeg (multi-source, proxy-aware) if none present. Run once. |
| `bezier.js` | Shared cubic-bezier easing solver + `EASE`/`interp`. Same curves as `references/motion-physics-and-timing.md`. Use in compositions so preview == render == export. |
| `render-frames.mjs` | Deterministic per-frame renderer. Drives `window.__setTime(frame,fps)` and screenshots each frame via Playwright OR system Chrome (CDP). |
| `encode.sh` | Frame sequence (+ optional audio) → H.264 MP4 (CRF17, faststart). `GIF=1` also emits a GIF loop. |
| `qa-contact-sheet.mjs` | Thumbnail grid every N seconds — the "pause every 2s" QA, automated. |
| `qa-motion-smoothness.mjs` | Per-frame pixel-diff. Flags JUMP / FREEZE / STUTTER; grades A–D. |

## Prerequisites

```bash
# once: ensure ffmpeg
bash scripts/setup-ffmpeg.sh

# in your video PROJECT dir (where you run the commands), install render deps:
pnpm add ws pngjs        # ws = system-Chrome CDP transport; pngjs = exact-diff QA
# (or: pnpm add playwright && pnpm exec playwright install chromium — preferred if reachable)
```

Why `ws`/`pngjs` in the project dir: the scripts resolve optional deps from the current working dir's `node_modules` first (ESM `import()` ignores `NODE_PATH`).

## End-to-end

```bash
# 1. render every frame deterministically
node scripts/render-frames.mjs \
  --html ./index.html --out ./frames \
  --fps 30 --duration 20 --width 1920 --height 1080 [--scale 2]

# 2. encode (silent)            -> out.mp4
FFMPEG=~/.openclaw/workspace/.bin/ffmpeg bash scripts/encode.sh ./frames out.mp4 30
#    encode with audio + GIF    -> final.mp4 + final.gif
GIF=1 FFMPEG=~/.openclaw/workspace/.bin/ffmpeg \
  bash scripts/encode.sh ./frames final.mp4 30 ./assets/audio/mix.wav

# 3. QA
node scripts/qa-motion-smoothness.mjs --frames ./frames --json qa/motion.json
node scripts/qa-contact-sheet.mjs --in final.mp4 --out qa/contact.png --interval 2 --cols 6
```

## Composition contract

The HTML you render MUST expose:

```js
window.__setTime(frame, fps)  // REQUIRED: set scene to an exact frame (no real-time!)
window.__duration             // REQUIRED: total seconds
window.__ready                // OPTIONAL: true | Promise, resolved when assets loaded
```

See `templates/render-html-starter/index.html` for a ready skeleton with the easing token system wired in.

Golden rule: **all animation is a pure function of `frame`.** No `Date.now()`, no rAF-driven state. That's what makes renders reproducible and QA meaningful.

## Quality gate

Don't deliver until:
- smoothness grade is **A** or **B** (run `qa-motion-smoothness.mjs`),
- the contact sheet reads cleanly (no hard cuts/teleports where continuity was intended),
- `ffmpeg -i out.mp4` shows the expected duration / fps / streams.
