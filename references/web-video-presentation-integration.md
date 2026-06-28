# Web Video Presentation Integration For Product Promo Videos

Use this reference when importing workflow discipline from `web-video-presentation` into AI product promo videos.

## What To Adopt

`web-video-presentation` is strongest at production discipline:

- script and outline are separate artifacts
- outline plans rhythm and information density, not animation implementation
- hard checkpoints prevent building too far in the wrong direction
- the first implemented chapter/scene becomes the visual anchor
- step timing can be tied to narration/audio
- every chapter/scene has explicit self-check gates
- audio, recording, and final delivery are first-class phases

For product promo videos, adapt these ideas without turning the promo into a slide deck.

## Product Promo Version Of The Workflow

```text
product evidence / source material
-> script-reference.md
-> storyboard.md or outline.md
-> checkpoint: script / storyboard / visual route / real assets / render backend
-> product UI foundation
-> element blueprint
-> first anchor scene or static hero frame
-> checkpoint: anchor scene quality
-> remaining scenes
-> audio / narration / cue plan
-> render
-> keyframe QA
-> delivery audit
```

## Script Vs Outline

### Script Reference

The script reference answers:

- What is the product thesis?
- What is the viewer supposed to feel and understand?
- What is said or implied at each time range?
- What product proof must be visible?
- What is the transition object between beats?

### Outline / Storyboard

The outline or storyboard answers:

- How many beats or scenes?
- What is on screen in each beat?
- What information density is required?
- Which real product evidence supports the beat?
- What assets are needed?

The outline should not prescribe:

- CSS properties
- exact keyframes
- milliseconds
- animation libraries
- detailed easing

Reason: if the outline writes the animation too early, implementation becomes a translation exercise instead of a design decision. Motion should be chosen after the scene's inner action is clear.

## Checkpoint Plan For Product Promo

After script and storyboard are created, align or document five things:

1. **Script / thesis**: what the film is saying.
2. **Storyboard / beat plan**: what each scene proves.
3. **Visual route**: brand tone, typography, layout system, reference style.
4. **Real assets**: logo, screenshots, videos, product routes, generated assets, missing placeholders.
5. **Development mode / render backend**:
   - HTML/GSAP/Playwright for fastest iteration.
   - HyperFrames for web-coded video with tooling.
   - Remotion for production-grade React video, captions, voiceover, and 60fps render.
   - Generative video models only for b-roll or atmospheric footage, not UI proof.

## First Anchor Scene

Do not build the whole video before validating one complete scene.

The first anchor scene must prove:

- visual identity
- typography
- product surface credibility
- motion grammar
- proof density
- audio timing if narration/music exists

For product launch videos, the anchor is often:

- brand/category opening
- prompt/task entry
- first real product cockpit
- first proof object

After the anchor is approved or passes self-check, scale to the rest of the film.

## Beat / Step Rules

Borrow these step rules from `web-video-presentation`:

- One beat equals one focus.
- A list is not one beat if items are explained sequentially.
- If a scene says `Input -> Context -> Execute -> Proof -> Decide -> Handoff`, each node needs its own revealed moment.
- Keep each beat visually legible without relying on narration.
- Screen content should be denser than the spoken text because visuals can carry proof, metadata, and context.

## Audio Timing

For narration-driven product videos:

- create `narration.md` or per-scene narration segments
- each segment maps to a scene or step
- visual animation must finish inside the segment duration
- long narration means split the scene, not stretch one overloaded frame

For music/MG-driven product videos:

- create `audio-design.md`
- mark transition hits, UI clicks, logo pings, rail/node accents, and final fade
- verify the final file contains an audio stream

## Self-Check Gates

Run a strict self-check after each major artifact.

### Script / Storyboard

- Product thesis is clear.
- The film is a workflow or proof chain, not a page tour.
- Every beat has product proof.
- Every beat has a transition object.
- Missing assets are named.

### Anchor Scene / Static Frames

- The viewer can name the product surface within 2 seconds.
- Typography fits and respects hierarchy.
- Real product evidence is visible where required.
- The frame is not a generic SaaS card wall.
- No fake data, fake logos, emoji icons, or decorative filler.

### Motion Implementation

- Motion follows product meaning.
- Lists reveal one item at a time.
- Cursor/token movement changes a real module or state.
- Every 2-second QA pause has product view, object, action, and proof.
- Audio, if present, is synchronized with visual beats.

### Final Delivery

- MP4 exists and has expected duration/resolution.
- Audio stream exists when audio was requested.
- Keyframes/contact sheet exist.
- Source code and scripts are saved.
- `DELIVERY-AUDIT.md` lists final outputs, evidence, and remaining quality notes.

## Avoiding Dynamic PPT Failure

If the video starts to feel like dynamic PPT:

1. Remove large explanatory headings as the main structure.
2. Rebuild around one product object.
3. Replace generic card animation with product UI states.
4. Add real proof crops or reconstructed product modules.
5. Split lists into sequential beats.
6. Add an anchor scene review before continuing.

## How This Changes The Diga Agent Workflow

For Diga-style AI coding agent videos, the upgraded workflow should be:

```text
product code/screenshots
-> product thesis: AI coding work control cockpit
-> script-reference.md
-> storyboard.md / outline.md
-> static frames
-> anchor scene
-> layered animation
-> audio-design.md
-> rendered MP4 with sound
-> QA contact sheet
-> DELIVERY-AUDIT.md
```

The persistent object should be the task token, not a slide title. It should move through:

```text
Start -> Context -> Execute -> Proof -> Decide -> Handoff
```

That keeps the film aligned with product value rather than page-tour structure.
