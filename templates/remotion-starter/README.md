# Remotion Starter (production-grade React video)

Use this when a promo graduates from the HTML/GSAP prototype to a maintainable, 60fps,
data-driven React video (see `references/remotion-product-promo-backend.md`).

## Init (in a fresh dir)

```bash
# scaffold a remotion project
pnpm create video@latest         # pick "Blank" or "Hello World"
# OR add to existing:
pnpm add remotion @remotion/cli @remotion/transitions @remotion/player react react-dom

# copy these starter files into src/ and adapt:
#   src/Root.tsx          — registers compositions
#   src/motion.ts         — easing/stagger/duration tokens (SAME values as scripts/bezier.js)
#   src/storyboard.ts     — data-driven scene list
#   src/scenes/*.tsx      — one component per scene
```

## Render

```bash
pnpm exec remotion render src/index.ts MyPromo out/final.mp4 --fps 30 --codec h264
# 60fps:           --fps 60
# with props:      --props='{"title":"X"}'
# still / preview: pnpm exec remotion studio
```

## Why Remotion over the HTML pipeline

- React components for reusable scene/UI primitives.
- `useCurrentFrame()` + `interpolate()`/`spring()` = native frame-driven motion (same model as `__setTime`).
- `<TransitionSeries>` for built-in scene transitions.
- First-class captions / audio / props → many output variants from one template.

Keep the SAME motion tokens (`src/motion.ts`) as the HTML prototype so the look is identical.
The HTML pipeline (`scripts/`) stays useful for fast concept iteration; port to Remotion once
the script/storyboard/anchor-scene are locked.
