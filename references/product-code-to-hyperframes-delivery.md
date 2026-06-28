# Product Code To HyperFrames Delivery Workflow

Use this reference when the user provides brand assets, logo files, product code, screenshots, or a live frontend/backend project and asks for a premium product introduction video.

## Intake

Collect or infer these inputs from the provided project before writing the video:

- Brand assets: logo, icon, colors, typography, visual references, forbidden styles.
- Product evidence: frontend routes, backend capabilities, product screenshots, demo data, user workflows, real UI states.
- Story goal: launch video, product intro, feature demo, investor/brand film, short social cut, or internal concept demo.
- Output target: aspect ratio, duration, voiceover/no voiceover, music, caption language, final MP4 or preview only.

If any brand identity is missing and HyperFrames will be used, create or ask for the minimum needed `DESIGN.md` before composition HTML.

## Required Design Sequence

Do not start HyperFrames implementation until these artifacts exist:

1. `script-reference.md`
2. `element-blueprint.md`
3. `visual-language.md` or `DESIGN.md`
4. `motion-assembly-plan.md`
5. static hero frames or keyframe screenshots

The intended sequence is:

```text
product/code analysis
-> brand and visual identity
-> product UI foundation and route/component capture
-> script reference by seconds
-> element blueprint
-> static hero frames
-> HyperFrames composition
-> lint / validate / inspect
-> preview
-> render
```

## Script Reference Format

The script must be time-coded before animation work starts. Use 5-8 second beats for a 45-60 second film unless the product requires another rhythm.

For every beat, include:

- Time range.
- On-screen scene.
- Meaning to express.
- Product proof being shown.
- Required elements and assets.
- Visual language.
- Motion language.
- Reason for the design choice.
- Transition object into the next beat.

Template:

| Time | Scene | Meaning | Product Proof | Elements | Visual Language | Motion Language | Reason | Transition Object |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0-5s | Small entry action | Where the user starts | Real input / route / object | logo, input, cursor | quiet, premium, product-first | slow reveal, magnetic cursor | reduce complexity first | prompt card |

## Element Blueprint Rules

Every visual element should be tied to product evidence or brand identity.

Classify elements as:

- Brand: logo, color, typography, sonic/visual motif.
- Product surface: screenshots, route captures, real UI panels, backend result states.
- Semantic motion object: cursor, prompt card, file chip, status pill, progress rail, publish path.
- Proof object: generated artifact, dashboard, report, editable canvas, saved item, API response, community/gallery.
- Atmosphere: shadows, glows, depth planes, grain, blur, particles, only when supporting hierarchy.

Avoid generic SaaS placeholders unless the product code truly lacks a state and the placeholder is marked for replacement.

## Product UI Foundation Gate

Before writing a video composition from a frontend project, inspect the actual product surface:

- Identify framework and component system: React/Next/Vue, Tailwind, shadcn/ui, Radix, Ant Design, MUI, Chakra, or custom components.
- List real routes and user workflows.
- Capture or reconstruct real UI states: empty, loading, running, success, error, published.
- Inventory reusable components: shell, sidebar, topbar, table, card, badge, tabs, prompt/editor, queue, inspector, publish panel, community card.
- Define the product object per beat: account, prompt, file, task, artifact, project, community work, lesson, report, deployment.

If the product UI is unclear, build `product-ui-foundation.md` before script implementation. A viewer should understand the product view without relying on narration.

## Visual Language Requirements

Premium design means restraint plus precision:

- Use brand color as semantic emphasis, not as a page wash.
- Preserve real UI texture: spacing, labels, panels, browser chrome, device frames, and state changes.
- Make every hero frame readable without narration.
- Let product objects carry the story; keep headlines short.
- Build visual contrast between user input, AI/product work, artifact proof, and final product system.
- No one-note palettes, decorative blobs, random card floating, or transitions that do not carry a product object.

## HyperFrames Implementation Contract

When using HyperFrames:

- Read HyperFrames `typography.md`, `motion-principles.md`, and `transitions.md` before writing a multi-scene composition.
- Follow the visual identity gate: use existing `DESIGN.md`, create one from brand assets, or ask for the missing style inputs before writing HTML.
- Build layout before animation. Each scene needs a static hero frame that works at its most visible moment.
- Use GSAP entrances for every scene element.
- Use transitions between scenes; do not rely on jump cuts.
- Do not add exit animations before transitions except on the final scene.
- Register timelines synchronously in `window.__timelines`.
- Use muted video plus separate audio when media has sound.

## Quality Bar

Before handoff, run:

```bash
npx hyperframes lint
npx hyperframes validate
npx hyperframes inspect --samples 15
```

For final video output, render:

```bash
npx hyperframes render --fps 60 --quality high
```

If rendering fails, run:

```bash
npx hyperframes doctor
```

Deliver the Studio preview URL when preview is running, not the source `index.html` path.

## Failure Conditions

Stop and return to design if:

- The video is a page tour rather than a workflow.
- Effects appear without a product reason.
- The script does not identify transition objects.
- The element blueprint does not cite real product evidence.
- The frame at any 2-second pause lacks a main object, product action, or proof.
- The HyperFrames composition has layout overflow, contrast warnings, or unregistered timelines.
