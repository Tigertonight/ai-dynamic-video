# Remotion Product Promo Backend

Use this reference when a promo video should graduate from an HTML/GSAP prototype into a maintainable, production-grade video project.

## Why Remotion

The strongest high-star open-source backbone found for code-driven promotional videos is Remotion:

- React component model for scenes and product UI primitives.
- Timeline and frame-based rendering instead of ad hoc time math.
- Good fit for captions, voiceover, audio waveforms, Lottie, SVG, and reusable scene components.
- Easier to maintain than a single large HTML file once a video has many scenes.
- More suitable for final 60fps delivery than a screenshot-loop prototype.

Use HTML/GSAP/Playwright for fast concept iteration. Use Remotion when the concept has passed static-frame or V1/V2 review and needs to become a reusable video system.

## Backend Decision

| Need | Prefer |
| --- | --- |
| Quick local prototype, one-off demo | HTML + GSAP + Playwright/ffmpeg |
| Web-coded composition with studio tooling | HyperFrames |
| Production-grade product launch film | Remotion |
| Caption/voiceover/audio timing as first-class data | Remotion |
| Generated cinematic b-roll | AI video model, then import as media |
| Small looping status or icon animation | Lottie / Rive / SVG / mojs |

## Recommended Project Shape

```text
src/product-promo/
  storyboard.ts
  tokens.ts
  audio-cues.ts
  Root.tsx
  scenes/
    01BrandCategory.tsx
    02Problem.tsx
    03Workflow.tsx
    04ProductCockpit.tsx
    05Execution.tsx
    06Proof.tsx
    07Decision.tsx
    08Handoff.tsx
    09Close.tsx
  components/
    BrandLockup.tsx
    TaskToken.tsx
    ProductShell.tsx
    WorkflowRail.tsx
    ProofCapsule.tsx
    PhoneFrame.tsx
    DecisionCard.tsx
```

## Storyboard Data Model

Keep scenes data-driven:

```ts
export const scenes = [
  {
    id: "brand",
    start: 0,
    duration: 4,
    title: "AI coding work control cockpit",
    proof: ["brand logo"],
    transitionObject: "task-token",
  },
];
```

Motion should derive from frame/time state:

```ts
const frame = useCurrentFrame();
const progress = interpolate(frame, [start, end], [0, 1], {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
});
```

Avoid storing motion as exported image frames unless the frame is a real captured proof surface.

## Migration From HTML/GSAP Prototype

When migrating an existing HTML promo:

1. Preserve the script, storyboard, static frames, and QA notes.
2. Convert repeated DOM structures into React components.
3. Convert manual `__setTime(t)` logic into frame-based interpolations.
4. Move scene timings into `storyboard.ts`.
5. Move design constants into `tokens.ts`.
6. Replace screenshot backgrounds with composited proof components where possible.
7. Add captions or audio cue timelines.
8. Render 2-second contact sheets before final MP4.

## Quality Rules

- Do not use Remotion as a way to skip product design. The same script/storyboard/static-frame gates still apply.
- Build the first anchor scene before building all scenes.
- Use real product screenshots as proof surfaces, not as the full visual system.
- Keep scene components small enough to inspect and revise.
- Captions and narration must be generated from one truth source, not duplicated across files.
- For final render, verify video stream, audio stream, duration, frame rate, and contact sheet.

## Diga Agent Application

For the current Diga Agent video, V7 HTML is a valid prototype. A serious next version should port V7 into Remotion:

```text
storyboard-v6.md
-> index-v7-layered.html prototype
-> Remotion scenes/components
-> voiceover/caption/audio cue source
-> 60fps render
-> DELIVERY-AUDIT.md
```

This would make future edits easier: changing scene timing, swapping screenshots, adding captions, or producing shorter social cuts would not require manually editing a single long HTML file.
