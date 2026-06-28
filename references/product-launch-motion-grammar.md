# Product Launch Motion Grammar Reference

Use this reference when analyzing or building high-quality AI product launch videos, especially UI-heavy videos like `Introducing Claude Design by Anthropic Labs`.

## Core Thesis

A strong product launch video is not a tutorial, not a screen recording, and not a sequence of feature slides. It is a proof chain:

```text
category mark
-> input surface
-> AI work state
-> visual artifact
-> natural-language edit
-> plan/progress
-> tweak/control panel
-> full workspace model
-> second use case
-> many output types
-> export/handoff
-> scale wall
-> quiet brand close
```

The key is not a specific visual effect. The key is an animation grammar:

```text
input entry
-> AI working process
-> visible output
-> controllable parameters
-> multiple output proof
-> delivery loop
```

When rebuilding with WebCoding, Remotion, or HyperFrames, split every shot into:

- frame state
- main action
- product proof
- exit state into the next shot

Do not start by chasing WebGL effects.

## Claude Design Timeline Pattern

| Time | Shot | Design Logic | Implementation Pattern |
| --- | --- | --- | --- |
| 0:00-0:08 | Category mark | Define category before features; large whitespace creates brand stability. | Cream background, centered icon/title, opacity + subtle scale. |
| 0:08 | Empty prompt input | Establish product entry: user only needs to describe what to create. | Large `PromptCard`, delayed buttons, subtle shadow. |
| 0:12 | Files + visual background | Prompt gains context; background visual is the prompt's metaphor, not decoration. | Foreground prompt card + file chips; background globe/video/3D layer. |
| 0:16 | AI generating | Make invisible AI work visible without losing visual anchor. | Spinner card, background arcs draw on, points scale in. |
| 0:20 | Natural-language tweak | Prove output is iterative, not one-shot. | Toolbar close-up, tweak popover, typewriter input, cursor. |
| 0:24 | Plan / Progress | Productize AI work steps. | Checklist rows, checkmarks, strikethrough, active row. |
| 0:28 | Control panel | Prove generated output is parameterized and editable. | Dense controls, sliders, toggles, parameters bound to visible artifact. |
| 0:32 | Full editor | Teach the product mental model. | Persistent editor shell: left process, center artifact, right controls, top toolbar. |
| 0:36-0:48 | Second use case | Prove the system generalizes beyond one impressive demo. | New artifact type, same interaction grammar and controls. |
| 0:52 | Page wall | Show capability scale after specific examples have been understood. | 5-6 mini templates duplicated into 20+ tiles; camera zoom-out. |
| 0:56-1:04 | Wall close-ups | Add local detail so the wall is not just noise. | Zoom into selected tile, bounding box, knobs, chart line. |
| 1:08 | Export / handoff | Close the product loop by showing delivery. | Export menu, cursor hover, zip/PDF/PPTX/HTML/handoff options. |
| 1:10 | Full wall | Final capability proof. | Large canvas with many editor tiles, only a few live animations. |
| 1:20 | End card | Collapse complexity back into brand memory. | Cream background, logo/title, simple fade. |

## Design Logic Rules

### 1. Establish Entry Before Capability

Start with the product category or entry point. Do not begin with a dense wall or feature list.

Good:

```text
Design
-> prompt card
-> imported files
```

Bad:

```text
20 generated screens
-> then explain prompt
```

### 2. Every Complex Visual Needs A Product Reason

The globe is justified by `cities`, `culture`, `flow`, and `globe` in the prompt. A page wall is justified by scale proof. Avoid visuals that are merely "cool."

### 3. Productize AI Work

AI process should appear as UI:

- spinner
- plan
- progress rows
- active step
- checkmarks
- strikethrough
- generated files
- preview states

This makes AI feel procedural and trustworthy.

### 4. Prove Controllability

The strongest proof is not that AI generates a beautiful output. It is that the output can be changed:

- tweak prompt
- knobs
- sliders
- swatches
- bounding boxes
- editable panels
- viewports

### 5. Earn Scale

Do not show the gallery/page wall too early. First show one complete workflow, then a second use case, then scale.

Recommended structure:

```text
single input
-> single artifact
-> edit/control proof
-> second artifact type
-> wall of many artifacts
```

### 6. End Quiet

After dense UI, return to a minimal brand lockup. The contrast makes the brand feel premium.

## Motion Slices

### Prompt To Artifact

Required layers:

- cream prompt card
- file chips
- dark visual background
- spinner/work state
- artifact formation

Main action:

```text
input materials become visual system
```

### Tweak To Controls

Required layers:

- toolbar close-up
- tweak popover
- plan/progress checklist
- control panel
- visible artifact response

Main action:

```text
natural-language edit becomes parameterized control
```

### Export To Wall

Required layers:

- export/handoff menu
- current artifact
- page wall / gallery wall
- camera pull-back
- final brand card

Main action:

```text
single deliverable proves scale and closes the loop
```

## WebCoding / Remotion Implementation Pattern

Recommended file structure:

```text
src/video/product-launch-study/
  ProductLaunchStudy.tsx
  storyboard.ts
  tokens.ts
  motion.ts
  scenes/
    01Title.tsx
    02PromptImport.tsx
    03GenerateArtifact.tsx
    04TweaksPlan.tsx
    05TweakControls.tsx
    06SecondUseCase.tsx
    07ExportHandoff.tsx
    08GalleryWall.tsx
    09EndCard.tsx
  components/
    ProductEditorShell.tsx
    PromptCard.tsx
    ArtifactCanvas.tsx
    TweakPanel.tsx
    PlanList.tsx
    PhoneMockup.tsx
    WallTile.tsx
```

Recommended development order:

1. Build the unified editor/product shell.
2. Build the prompt card so the entry is credible.
3. Build the hero artifact background.
4. Build the tweak panel and plan list.
5. Build 5-6 mini templates: globe, mobile, deck, article, dashboard, landing page.
6. Build gallery wall by duplicating mini templates.
7. Only then add camera zoom, blur, shadow, and delays.

## Remotion / WebCoding Mindset

Do not store keyframes as images. Store state rules:

```ts
const camera = {
  startScale: 1.28,
  endScale: 0.72,
  startX: -500,
  endX: -120,
};

const tile = {
  type: "dashboard",
  x: 600,
  y: 240,
  delay: 18,
};
```

Then generate each frame from current time:

```ts
const frame = useCurrentFrame();
const scale = interpolate(frame, [0, 150], [camera.startScale, camera.endScale]);
```

Traditional animation stores drawn frames. WebCoding animation stores rules for generating frames.

## Sketching Rule

Sketch composition and shot intent before coding. The sketch only needs to answer:

1. What is the main visual?
2. What must the viewer understand in this second?
3. How does this shot connect to the next shot?

Example prompt/globe sketch:

```text
background: dark globe
center: white prompt card
top of card: two file chips
bottom of card: Import / Send
main action: static globe becomes arc network
```

Example wall sketch:

```text
large canvas: 4 rows x 5 columns of editor windows
center: black globe tile
right: blue data deck
left: event page / mobile app
main action: camera pulls from local tile to full wall
```

## Reusable Launch Video Skeleton

Use this skeleton for product launch videos:

```text
entry shot
-> generation shot
-> process shot
-> parameter/control shot
-> second-case shot
-> delivery shot
-> scale wall shot
-> brand close
```

Each shot should prove exactly one thing. Together they form the product story.
