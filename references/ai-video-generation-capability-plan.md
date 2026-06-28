# AI Video Generation Capability Plan

This is the production path for reaching the target: generating product promo videos comparable to the referenced GIF/video examples.

## 1. Inputs

For each new video, collect:

- product URL or screenshots
- product positioning and launch goal
- target audience
- target duration, usually 30s, 45s, 60s, or 80s
- must-show product states
- brand colors, typography, and logo assets
- reference videos or GIFs
- required output formats: MP4, GIF loops, still keyframes, source project

## 2. Analysis Output

Create `analysis.md` with:

- one-sentence product promise
- target belief
- product claims
- visual proof for each claim
- source assets
- reference motion patterns
- non-goals and anti-patterns

## 3. Story Output

Create `script.md` and `shot-list.md`.

The shot list should use this table:

| Time | Shot | Screen State | Main Action | Proof | Assets |
| --- | --- | --- | --- | --- | --- |
| 0:00-0:04 | Category open | Brand mark / product category | logo enters, UI hint appears | define category | logo |
| 0:04-0:10 | Prompt | prompt card and files | user asks / imports | low-friction input | prompt UI |
| 0:10-0:18 | Generation | product canvas | layers appear | AI working | generated UI |
| 0:18-0:30 | Control | controls / edits | parameter change | editable output | controls |
| 0:30-0:45 | Delivery | export / publish / handoff | action completes | real workflow | export UI |
| 0:45-0:60 | Scale | wall / variants / metrics | grid expands | ecosystem proof | cards |

## 4. Design System Output

Create `motion-system.md`:

- canvas: 1920x1080, 30fps or 60fps
- layout grid and safe areas
- type scale for title, UI labels, and captions
- color tokens
- component library
- transition vocabulary
- camera rules
- text readability rules

Recommended components:

- `PromptCard`
- `FileChip`
- `PlanChecklist`
- `ProgressRail`
- `ProductShell`
- `GeneratedCanvas`
- `ControlPanel`
- `CursorAction`
- `ExportMenu`
- `CommunityWall`
- `MetricCounter`
- `BrandClose`

## 5. Build Path

Use a web-native video stack for controllable UI motion:

1. Build scenes as HTML/CSS/JS or React components.
2. Animate with deterministic timelines.
3. Keep product UI as editable layers, not flattened screenshots.
4. Use screenshots only where authenticity matters.
5. Render MP4 and GIF excerpts from the same source.

HyperFrames or a similar HTML-to-video workflow is a good fit because the source material is interface-heavy and benefits from CSS/JS precision. For narrative previewing, the `web-video-presentation` workflow can be used first to lock pacing before final render.

## 6. Production Folder Template

For each video project:

```text
project-name/
  analysis.md
  script.md
  shot-list.md
  motion-system.md
  assets/
    screenshots/
    logos/
    reference/
  src/
    scenes/
    components/
    styles/
  renders/
    preview.mp4
    final-1080p.mp4
    loops/
  qa/
    keyframes/
    review-notes.md
```

## 7. Quality Bar

The final output should meet this bar:

- 1080p or higher.
- crisp UI text and clean visual hierarchy.
- product screenshots match the real product where needed.
- every motion has semantic purpose.
- no page-tour pacing.
- at least one delivery/proof moment: export, publish, deploy, handoff, save, community, or metric.
- source project remains editable for new product variants.

## 8. Immediate Next Build Milestone

The next concrete milestone is to build a reusable 60-second Cowork promo template:

1. Hook: "What does one AI account become?"
2. Account claim: prepared native AI accounts.
3. Creation: prompt becomes product artifact.
4. Deployment: checklist/progress makes engineering work visible.
5. Publishing: card enters Community.
6. Scale: community wall and counters expand.
7. Learning loop: Builder School becomes the next path.

This template can then be adapted to Claude Design, Notion Custom Agents, Perplexity Computer, OpenAI Video API, and similar AI product launches.
