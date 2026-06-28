# Portfolio Shot Language And Design Reference

Source: `references/cleaned/5472edaed60c5af4b65873d4950656ad.md`

Browser capture note: the in-app Browser reached the Xiaohongshu enterprise login page on 2026-06-12, so page media nodes could not be read directly from that session. Use the local cleaned text plus downloaded videos in `references/media/videos/` as the current offline reference set. A frame contact sheet was generated with ffmpeg at `reference-studies/portfolio-collection/contact-sheets/portfolio-reference-4s-contact-sheet.jpg`.

## Core Thesis

The portfolio is not a gallery of effects. It is a reusable method for translating product ability into shot language:

```text
real user action
-> product handoff
-> visible generation or reasoning
-> concrete artifact
-> management or publishing surface
-> distribution / learning / next-work loop
```

Every motion should answer one question for the viewer: what step did the product remove, compress, or make easier?

## Cross-Product Narrative Modules

Use these modules when writing scripts, element blueprints, and motion plans.

### 1. Entry Object

Start from the smallest believable action, not from a full product tour.

- Cowork: company AI account, prompt, creation request.
- Seal x Cowork: one lightweight natural-language request in Seal.
- Muse: "What's your Muse today?" plus a concrete page prompt and reference material.
- hi: an existing PRD / One Page document.
- BP Agent: scattered BI / PMO / HR / strategy questions.

Design rule: the first frame should make the user situation legible before the product gets complex.

### 2. Handoff Object

Show how intent moves from one surface to the product engine.

- Input field becomes a workbench.
- A small request expands into a task card, file, workspace, or canvas.
- Cross-product collaboration is shown by a visible migration path, not by explaining integrations in text.

Design rule: carry one object across the transition, such as a prompt card, cursor, badge, file chip, or line path.

### 3. Proof Object

The generated result must become inspectable.

- Cowork: Earth Orbit Intelligence Core with preview, editor, and control panel.
- Muse: generated page lands in an editable canvas with phone preview, layers, and property panel.
- hi: summary, follow-up answer, meeting chapter, transcript, and action items stay attached to source material.
- BP Agent: conversation turns into an ad diagnosis report.

Design rule: prove quality with product evidence, not abstract copy. Prefer screenshots, panels, score badges, real text blocks, and editable layers.

### 4. System Object

Show the artifact entering a product system.

- My Work proves storage and management.
- Deployment checklist and progress prove engineering conversion.
- Community wall proves public distribution.
- Course / School cards prove the next learning loop.
- Contacts, avatars, group chats, and role labels prove organizational context.

Design rule: do not show scale before the first artifact is understood. Expand only after the viewer has seen what is being scaled.

### 5. Closing Memory

End with a quiet product memory rather than more feature density.

- One strong artifact on screen.
- One brand or product mark.
- One next-step surface, such as Community, School, My Work, report, or workspace.

Design rule: after dense UI, reduce the frame so the audience remembers the product role.

## Shot Grammar

### First Shot: Low Complexity, High Specificity

Open with a familiar object: input, document, meeting, file, or work question. Avoid opening with a dashboard unless the dashboard itself is the user's current work surface.

Good opening questions:

- "Where does the user start?"
- "What object already exists before the AI acts?"
- "What is the smallest action that can trigger the whole loop?"

### Transformation Shot: Make Invisible Work Visible

Generation, deployment, summarization, and reasoning are invisible unless they are represented as visible state changes.

Useful objects:

- progress checklist
- status pills
- loading / thinking card
- cursor path
- file chip
- prompt card
- growing preview
- split before / after panels
- score badge

These objects are not decoration. They tell the viewer that the product is doing work.

### Proof Shot: Show The Artifact And Controls Together

For AI design and product-creation videos, a result alone can feel like a mockup. Pair the artifact with controls:

- preview plus editor
- page plus layer list
- phone canvas plus property panel
- report plus source context
- summary plus transcript
- generated website plus deploy status

The viewer should feel that the result is editable, managed, and inside a product, not pasted as a static image.

### Expansion Shot: Single Artifact To Ecosystem

Move from one artifact to many only after the proof shot.

Expansion patterns:

- card duplicates into a works wall
- work item enters My Work
- publish action grows into data capsules and community nodes
- one document flow expands into chat and meeting flows
- one agent conversation expands into contacts, groups, and roles

Scale is earned by continuity.

### Closing Shot: Loop Completion

The last shot should close the promise made by the first shot:

- creation request becomes published work
- question becomes editable page
- document overload becomes summary plus searchable detail
- scattered BP requests become one agent entry and a report

If the ending only shows a logo, the workflow is unfinished.

## Visual And Motion Principles

- Use real product surfaces as primary texture. Synthetic UI should be derived from screenshots, product states, or credible element blueprints.
- Design the motion line before animating. Each scene needs an entry object, transformed object, and exit object.
- Use cursor, red accent, card travel, or path line as continuity carriers.
- Keep typography quiet inside dense UI. Let product objects carry the story.
- Use contrast changes to mark semantic shifts: light workspace to dark preview, document to AI panel, prompt to canvas, report to distribution.
- When a scene contains many UI elements, animate only the semantic layer: prompt, output, status, score, selected object, or publish path.
- Avoid generic SaaS motion such as random card floating, decorative blobs, or page-by-page tours without causality.

## Frame-By-Frame Study Checklist

When analyzing or creating a promo video from this portfolio method, pause every 2 seconds and answer:

- What is the main object in this frame?
- What user action or product action just happened?
- What product ability is being proven?
- What object will carry us into the next frame?
- Is the viewer seeing a real workflow or only a visual montage?
- Has the artifact been understood before the video expands to a wall, community, report, or ecosystem?

If any frame cannot answer these, rewrite the script reference before touching animation code.

## Required Output Before Animation

For each beat, write this table before coding:

| Beat | User Situation | Entry Object | Product Action | Proof Object | Exit Object |
| --- | --- | --- | --- | --- | --- |
| 01 | Existing work context | document / input / question | summarize / generate / route | panel / preview / artifact | prompt card / cursor / file chip |
| 02 | Result begins forming | prompt card / task | build / refine / deploy | editable UI / status / score | full artifact |
| 03 | Artifact becomes product asset | artifact | save / publish / manage | My Work / report / gallery | community / school / next workflow |

Do not start a new coded demo until this table exists.

