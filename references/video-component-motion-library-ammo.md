# Video Component And Motion Library Ammo

Use this reference when a product promo video looks visually weak because the implementation lacks production-grade UI primitives, motion systems, 3D/WebGL components, or video-rendering infrastructure.

The goal is not to import many libraries into one video. The goal is to choose the right layer of ammunition for each shot.

## Recommended Stack For Premium Product Promo Videos

Default stack:

```text
Design tokens + shadcn/ui primitives
-> Magic UI / Aceternity / React Bits inspiration for animated UI patterns
-> GSAP timeline for film-level sequencing
-> Motion for React layout transitions when building inside React
-> Three.js / React Three Fiber / COBE for premium 3D hero objects
-> Rive or Lottie for logo, icon, mascot, and precomposed motion assets
-> HyperFrames or Remotion for final video composition/rendering
```

## Layer 1: UI Foundation And Design Tokens

### shadcn/ui

Use for: accessible base components, app-like product surfaces, dashboard panels, dialogs, buttons, badges, tabs, tables, forms.

Why it matters:

- It is not a sealed component library; it gives source code that can become the project component system.
- It pairs well with Tailwind, Radix-style primitives, design tokens, and product screenshots.
- It helps avoid low-quality invented UI.

Use in promo workflow:

- Convert product UI into reusable primitives: `Button`, `Badge`, `Card`, `Tabs`, `Dialog`, `Progress`, `Table`, `Command`.
- Customize tokens first: color, radius, spacing, typography, shadow.
- Animate with GSAP/Motion after the static frame is strong.

Avoid:

- Importing default components and leaving the default SaaS look unchanged.
- Letting component examples dictate the video story.

Source: https://ui.shadcn.com/docs

### Origin UI / COSS-style Copy-Paste Primitives

Use for: extra form controls, navs, app blocks, advanced primitives when shadcn lacks a specific surface.

Use in promo workflow:

- Good for building believable app screens quickly.
- Treat as raw material, not final art direction.

Sources:

- https://shadcn.io/template/origin-space-originui
- https://shadcntemplates.com/theme/origin-space-originui

## Layer 2: Animated UI Pattern Libraries

### Magic UI

Use for: animated product-marketing surfaces, beams, particles, marquee, terminal animations, bento grids, ripples, borders, list reveals.

Why it matters:

- Built for React, TypeScript, Tailwind, and Motion.
- Good companion to shadcn/ui.
- Useful when a frame needs a polished "AI product launch" texture.

Best promo use:

- Border beams for active panels.
- Animated lists for AI generation steps.
- Marquee/grid patterns for community proof.
- Particle/ripple effects only as secondary atmosphere.

Avoid:

- Using its flashy effects as the concept. The product action must still be the hero.

Source: https://magicui.design/

### Aceternity UI

Use for: high-impact animated cards, hero effects, background grids, spotlight effects, globe-inspired components, product showcase sections.

Best promo use:

- Borrow interaction patterns and surface treatment.
- Use selected components as references, then adapt tokens and layout.
- Useful for hero shots or specific polished modules, not for every scene.

Risks:

- Easy to overuse and become visually generic.
- Some patterns are landing-page native, not video-native; simplify before sequencing.

Sources:

- https://ui.aceternity.com/
- https://ui.aceternity.com/components
- https://ui.aceternity.com/components/github-globe

### React Bits

Use for: text effects, animated backgrounds, interactive UI accents, memorable product micro-scenes.

Best promo use:

- Use as a pattern library for tasteful animated text, reveals, hover-like transformations, and small background systems.
- Extract individual ideas; avoid stacking many effects.

Sources:

- https://reactbits.dev/
- https://github.com/DavidHDev/react-bits

### Animate UI

Use for: animated React primitives, icons, small interactions, motion-ready UI elements.

Best promo use:

- Replace static primitive UI with animated variants.
- Good for buttons, toggles, dialogs, tabs, icons, and compact UI states.

Source: https://animate-ui.com/

## Layer 3: Core Motion Engines

### GSAP

Use for: film-grade timeline sequencing, multi-scene choreography, SVG path drawing, staggered UI assembly, camera-like pushes, scrubbed composition exports.

Why it matters:

- Best default for video timeline control.
- Can animate almost anything JavaScript can touch.
- Works well with HyperFrames and plain HTML compositions.

Best promo use:

- Master timeline for all scenes.
- Semantic cursor/path movements.
- SVG route drawing, count-up metrics, masks, wipes, clip-paths, transforms.
- Keep a single source of truth for timing.

Source: https://gsap.com/

### Motion

Use for: React-native layout transitions, presence animations, gestures, component-level springs, smooth UI state changes.

Why it matters:

- Production-grade animation library for React, JS, and Vue.
- Lightweight API for component animation.
- Good for product surfaces built in React.

Best promo use:

- Animate real React product components before capture.
- Create polished layout transitions and state morphs.
- Use with Magic UI or shadcn-based screens.

Source: https://motion.dev/

### Anime.js

Use for: lightweight DOM/SVG/text animations, independent micro-animation modules, simple non-React prototypes.

Best promo use:

- SVG morph-like motion, staggered characters, icon motion, decorative lines.
- Smaller scenes where GSAP is not needed.

Rule:

- If the shot needs a master timeline, use GSAP. If it is a compact standalone animation, Anime.js can be enough.

Sources:

- https://animejs.com/
- https://animejs.com/documentation/

## Layer 4: 3D, WebGL, And Hero Objects

### Three.js

Use for: premium 3D hero scenes, physical depth, product objects, camera moves, particles, globe/mesh scenes, shader-based scenes.

Best promo use:

- Full-bleed or dominant hero objects, not tiny decorative widgets.
- Use when the product concept benefits from spatial metaphor: map, network, orbit, data layer, system core.

Source: https://threejs.org/

### React Three Fiber + Drei

Use for: React-friendly Three.js scenes, reusable 3D components, camera controls, helpers, declarative composition.

Best promo use:

- Product videos based on React codebases.
- Interactive 3D product hero frames.
- Faster component reuse than raw Three.js.

Sources:

- https://r3f.docs.pmnd.rs/getting-started/examples
- https://threejs-journey.com/lessons/what-are-react-and-react-three-fiber

### COBE

Use for: lightweight WebGL globe shots, GitHub/Stripe-style globe, location markers, orbit/data-node visuals.

Best promo use:

- Replace flat CSS globes with a believable WebGL globe.
- Use any DOM element as marker overlays when labels need crisp typography.
- Good default for "global network / data flow / community map" shots.

Source: https://github.com/shuding/cobe

### react-globe.gl

Use for: data-rich globe visualizations, arcs, points, polygons, and layers.

Best promo use:

- When the product has real geo/data proof.
- When the shot needs multiple data layers rather than just a decorative globe.

Source: https://github.com/vasturiano/react-globe.gl

### OGL

Use for: custom lightweight WebGL/shader scenes when Three.js is too heavy and the team can write shader-like code.

Best promo use:

- Premium image distortion, shader backgrounds, particles, masked texture transitions.

Avoid:

- Using OGL for ordinary UI motion.
- Using it without a precise art direction.

Sources:

- https://github.com/oframe/ogl
- https://oframe.github.io/ogl/examples/

### tsParticles

Use for: controlled particle systems, confetti, subtle signal fields, data dust, background atmosphere.

Best promo use:

- Success/publish burst.
- Ambient AI generation field.
- Very sparse, low-opacity particles around a hero object.

Avoid:

- Full-screen generic particle backgrounds.

Source: https://particles.js.org/

## Layer 5: Precomposed Motion Assets

### Jitter

Use for: fast MG animation production from Figma-like compositions, social-ready motion snippets, title cards, logo stings, and small explainers.

Why it matters:

- Browser-based motion design tool.
- Can export MP4, MOV, WebM, GIF, and lightweight Lottie.
- Supports high-resolution exports such as 4K and high frame rates, useful when the asset should be baked into the final video rather than rendered live in the browser.
- Has a Figma-to-Lottie workflow, useful when product screens or brand shapes start in Figma.

Best promo use:

- Brand open or close stings.
- Short MG explainers between product states.
- Text cards that need polished keyframed timing.
- Reusable 1-3 second animated inserts.

Avoid:

- Replacing the whole coded product workflow with Jitter exports.
- Exporting every element as video and losing code-level timing control.

Sources:

- https://jitter.video/
- https://jitter.video/product/
- https://jitter.video/changelog/

### Lottielab

Use for: creating, editing, recoloring, cropping, and cleaning Lottie JSON assets without After Effects.

Why it matters:

- Designed for product teams shipping Lottie to apps and websites.
- Can create and edit Lottie animations, including paths and colors.
- Useful for adapting downloaded LottieFiles assets to the product color system.

Best promo use:

- Recolor marketplace Lottie assets into brand tokens.
- Remove extra layers from noisy downloaded assets.
- Create simple icon/state animations from SVG.
- Maintain a local pack of loaders, checks, alerts, and product-state icons.

Source:

- https://www.lottielab.com/
- https://www.lottielab.com/lottie/lottie-editor

### SVGator

Use for: creating SVG/Lottie animations from vector artwork when After Effects is overkill.

Why it matters:

- Browser-based SVG/Lottie animation tool.
- Can export production-ready SVG and Lottie animations.
- Useful for teams already comfortable with design tools but not AE.

Best promo use:

- Animated line illustrations.
- Minimal logo marks.
- Tiny state illustrations.
- Clean vector UI motion that needs editable paths and color control.

Source:

- https://www.svgator.com/
- https://www.svgator.com/create-lottie-animation

### Lottie Creator / dotLottie State Machines

Use for: interactive Lottie assets with multiple states and triggers.

Why it matters:

- Lottie Creator is a web-based animation tool for lightweight interactive motion design.
- dotLottie state machines let one animation file contain states and trigger-based transitions.
- Useful when a cursor click or product state should drive an icon/mascot/status animation.

Best promo use:

- AI assistant states: idle, thinking, success, error.
- Button or CTA animations reacting to the red cursor.
- Product status chips that animate between queued, generating, published.

Sources:

- https://lottiefiles.com/lottie-creator
- https://lottiefiles.com/state-machine
- https://dotlottie.io/

### dotLottie Web

Use for: rendering and controlling dotLottie/Lottie assets in web and React compositions.

Why it matters:

- Official LottieFiles player for web.
- The package is the core web player for dotLottie and framework-specific players.
- Supports web, React, Vue, Svelte, SolidJS, and Web Components via the dotLottie ecosystem.

Best promo use:

- Embed `.lottie` assets in HyperFrames/HTML scenes.
- Control playback from GSAP or a Remotion frame driver.
- Keep multiple themed animation states in a compact asset format.

Sources:

- https://developers.lottiefiles.com/docs/dotlottie-player/dotlottie-web/
- https://github.com/LottieFiles/dotlottie-web

### Rive

Use for: interactive vector components, state-machine-based logo/mascot/icon systems, app-ready animations that react to input.

Why it matters:

- Designers and developers can share the same shipped animation.
- State machines connect animations and logic.

Best promo use:

- Brand logo open/close.
- Mascot or assistant state.
- Button/icon states that respond to the red cursor.
- Reusable animated product symbols.

Sources:

- https://rive.app/
- https://rive.app/docs/editor/state-machine

### Lottie / dotLottie

Use for: After Effects-derived vector motion, animated icons, loaders, small visual accents, brand intro fragments.

Why it matters:

- JSON-based animation format.
- Lightweight, scalable, easy to embed.

Best promo use:

- Logo reveal.
- Status loaders.
- Small repeated icon animations.
- Imported AE motion when code would be slower.

Sources:

- https://developers.lottiefiles.com/
- https://github.com/airbnb/lottie-web
- https://lottie.airbnb.tech/
- https://github.com/airbnb/lottie/blob/master/after-effects.md

### LottieFiles Free SVG Element Animations

Use for: sourcing lightweight motion assets when a video lacks polished micro-animation, icon motion, state transitions, or brand-supporting SVG/Lottie elements.

Source page:

- https://lottiefiles.com/free-animations/svg

Why it matters:

- The page is specifically for animated SVG element resources.
- It exposes a large free pool of SVG-related animations that can be searched and filtered.
- LottieFiles lists download formats such as dotLottie, Lottie JSON, MP4, and GIF for animation packs, which makes the same asset usable in both HTML preview and final rendered video.
- The page links adjacent tooling that matters for a video pipeline: Web Player, SVG to Lottie, Lottie to GIF, Lottie to dotLottie, JSON Editor, and Optimize Lottie.

Best promo use:

- Brand open / brand close supporting flourishes.
- AI thinking / loading states.
- Success, check, publish, upload, export, and notification moments.
- Small animated icons inside cards, dashboards, and status panels.
- Empty states or background detail inside product surfaces.
- Looping accents that can run quietly behind a scene without becoming the main concept.

Search terms worth saving:

- `loading`
- `success`
- `check`
- `confetti`
- `ai`
- `arrow`
- `login`
- `error`
- `money`
- `404`
- `interactivity`
- `theming`

Selection checklist:

- Choose assets with simple silhouettes and few colors; recolor them to match the product token system.
- Prefer loopable animations under 2 seconds for UI states.
- Prefer one-shot animations for clicks, publish success, and scene transitions.
- Download Lottie JSON or dotLottie for in-browser animation when transparency and scaling matter.
- Download MP4 only when browser playback stability or exact rendering matters more than color/theme control.
- Keep a license/source note next to every downloaded file.
- Do not use a random marketplace animation as the hero idea; it must support a product beat already defined in the script.

Local asset workflow:

```text
search LottieFiles by semantic need
-> preview motion and inspect loop quality
-> download JSON/dotLottie/MP4
-> store under project assets/lottie/ or assets/video/
-> rename by function, not source title
-> record source URL and license in assets/README.md
-> test in browser frame and rendered MP4
```

Recommended folder contract:

```text
assets/
  lottie/
    loading-ai-work-state.json
    publish-success-check.json
    logo-flourish.dotlottie
  video/
    confetti-success-alpha.mp4
  README.md
```

Use with:

- `lottie-web` or dotLottie Web Player for HTML/HyperFrames compositions.
- GSAP for synchronizing Lottie playback with the master timeline.
- FFmpeg when converting MP4/GIF previews or testing final render consistency.

Avoid:

- Mixing many unrelated animation styles in one video.
- Using colorful marketplace assets without recoloring to the brand palette.
- Using Lottie for the main 3D hero object; use WebGL/Three/COBE for that.
- Using GIF as a final asset unless no better source exists.

## Layer 6: Video Composition And Rendering

### HyperFrames

Use for: HTML-based video composition, GSAP timelines, captions, voiceover, audio-reactive visuals, and local preview/render workflow.

Best promo use:

- Default video implementation target in this project.
- Good when the design is web-native and the final output is MP4.

Rule:

- Build static hero frames first.
- Then assemble with GSAP/HyperFrames.

### Remotion

Use for: React-based programmable video, reusable templates, props-driven rendering, product videos generated from app data.

Best promo use:

- When the product is already React.
- When we need many variants from the same template.
- When screenshots/data/logo/copy should become props.
- When a product video should be assembled from reusable React components instead of a single hand-authored HTML timeline.
- When dynamic data, screenshots, captions, avatar clips, or localization need to generate many output variants.

Core Remotion building blocks:

- `Composition`: declares the video entrypoint, duration, size, fps, and props.
- `Sequence`: time-shifts components and scenes.
- `AbsoluteFill`: fills the video canvas with layout layers.
- `useCurrentFrame`: turns frame number into animation state.
- `interpolate` and `spring`: map frames to values and physical-feeling motion.
- `TransitionSeries`: animates between absolutely positioned scenes.

Best companion packages/patterns:

- `@remotion/transitions` for scene-to-scene movement.
- `@remotion/animation-utils` for transform/style interpolation helpers.
- Remotion resources/templates when starting a common social/video format.
- R3F/Three/Spline imports for 3D scene layers when the product is React-native.

Source: https://www.remotion.dev/

Additional sources:

- https://www.remotion.dev/docs/the-fundamentals
- https://www.remotion.dev/docs/sequence
- https://www.remotion.dev/docs/interpolate
- https://www.remotion.dev/docs/spring
- https://www.remotion.dev/docs/transitioning
- https://www.remotion.dev/docs/resources

### Motion Canvas

Use for: code-driven explainer videos, diagrams, synchronized voiceover, vector/canvas educational scenes.

Best promo use:

- Explaining architecture, workflow, model reasoning, graph transitions.
- Less ideal for capturing real HTML product UI compared with HyperFrames/Remotion.

Sources:

- https://github.com/motion-canvas/motion-canvas
- https://motion-canvas-docs.vercel.app/

### Manim

Use for: precise programmatic animation, diagrams, math/logic explainers, graph-like system concepts, and technical education segments.

Why it matters:

- Python-based animation engine.
- Strong for precise explanatory visuals, inspired by the style of mathematical explainer videos.

Best promo use:

- Explain AI workflow architecture.
- Animate graphs, matrices, model-flow diagrams, or algorithmic concepts.
- Create a 5-10 second technical insert that would be awkward in DOM.

Avoid:

- Real product UI screens; use HyperFrames/Remotion for those.
- Brand-heavy UI motion unless the visual is diagrammatic.

Sources:

- https://www.manim.community/
- https://docs.manim.community/en/stable/

### Theatre.js

Use for: art-directed keyframe animation in browser, especially 3D scenes with designer-like timeline control.

Best promo use:

- 3D camera choreography.
- Cinematic object motion that needs manual keyframe taste.

Source: https://www.theatrejs.com/

## Layer 6.5: SVG, MG Effects, And Text Motion Libraries

### mo.js

Use for: motion-graphics bursts, shape explosions, swirls, click feedback, and playful UI energy.

Why it matters:

- Describes itself as a motion graphics toolbelt for the web.
- Provides declarative control and built-in primitives like shape, swirl, burst, and stagger.

Best promo use:

- Click burst around the semantic red cursor.
- Publish success burst.
- Subtle brand accent explosions, if the brand can support playfulness.

Avoid:

- Serious enterprise UI shots where burst effects look toy-like.
- Long timeline orchestration; use GSAP as the master timeline.

Sources:

- https://mojs.github.io/
- https://github.com/mojs/mojs

### SVG.js

Use for: direct SVG manipulation and animation when SVG needs to be generated or modified in code.

Why it matters:

- Lightweight SVG manipulation and animation library.
- No dependency requirement.

Best promo use:

- Generate diagrams, routes, UI glyphs, and animated SVG overlays.
- Pair with GSAP or native timeline logic for frame-accurate video work.

Source:

- https://svgjs.dev/

### Vivus

Use for: hand-drawn SVG line reveal animations.

Why it matters:

- Lightweight, dependency-free SVG stroke drawing effect.
- Good when the shot needs a drawn diagram or sketch-like logo outline.

Best promo use:

- Draw-on logo mark.
- Path-based workflow diagram.
- Hand-drawn annotation effect.

Avoid:

- Filled icon animation; Vivus is strongest for paths/strokes.

Sources:

- https://maxwellito.github.io/vivus/
- https://github.com/maxwellito/vivus

### Snap.svg

Use for: advanced SVG masking, clipping, patterns, gradients, and group manipulation in modern browsers.

Best promo use:

- Rich vector transitions.
- SVG masks and reveal effects.
- Complex logo treatment when SVG.js is too simple.

Source:

- https://snapsvg.io/

### Two.js

Use for: simple 2D shape animation with SVG/Canvas/WebGL renderers.

Best promo use:

- Abstract MG shape scenes.
- Diagram-like motion that should remain renderer-flexible.
- Simple animated vector systems paired with a master timeline.

Source:

- https://two.js.org/

### SplitType / Splitting.js / TypeIt

Use for: high-quality text motion when typography is the scene object.

Best promo use:

- Split Chinese/English headings into lines, words, or characters for staggered animation.
- Cursor typing or command-line moments.
- Kinetic typography inserts.

Rules:

- Do not animate Chinese characters one-by-one unless the style intentionally calls for it.
- Prefer line/word groups for professional product videos.

Sources:

- https://github.com/lukePeavey/SplitType
- https://splitting.js.org/
- https://www.typeitjs.com/

### Popmotion

Use for: low-level spring/keyframe/inertia primitives when a lightweight animation engine is needed outside React.

Best promo use:

- Small physics interactions.
- Custom cursor inertia.
- Prototype-level motion before committing to GSAP/Motion.

Source:

- https://github.com/popmotion/popmotion

## Layer 7: Website Capture And Page Transition Support

### Lenis

Use for: smooth scroll capture, parallax website-to-video shots, scroll-synced product walkthroughs.

Best promo use:

- If a product page has a long scroll story and the shot intentionally uses scroll as camera movement.

Source: https://lenis.dev/

### Barba.js

Use for: fluid page transitions in captured web products.

Best promo use:

- If product scenes are actual route transitions and must feel SPA-like.

Source: https://barba.js.org/docs/getstarted/intro/

### Swup

Use for: page transitions in multi-page websites when route changes need to feel cinematic.

Best promo use:

- Capturing a product website as a flowing route-based video.
- Making route transitions feel designed before screen recording.

Source:

- https://swup.js.org/

## Layer 8: 3D Design Tools And Exportable Scene Sources

### Spline

Use for: designer-friendly 3D assets and interactive scenes that can be embedded or exported into code.

Why it matters:

- Spline can export scenes as code for web, including React/Vanilla workflows.
- Remotion has guidance for importing Spline/R3F scenes, although workflow details may change over time.

Best promo use:

- Product object hero scenes.
- Abstract brand objects.
- 3D device/product mockups.
- Camera moves that are easier to art-direct visually than in raw Three.js.

Avoid:

- Relying on Spline iframe embeds for final video if render determinism or offline rendering matters.
- Making decorative 3D objects that do not express the product story.

Sources:

- https://docs.spline.design/exporting-your-scene/web/exporting-as-code
- https://github.com/splinetool/react-spline
- https://www.remotion.dev/docs/spline

## Decision Matrix

| Shot Need | First Choice | Backup |
| --- | --- | --- |
| Real app UI surface | shadcn/ui + product CSS tokens | Origin UI primitives |
| Animated SaaS polish | Magic UI / Aceternity patterns | React Bits / Animate UI |
| Master video timeline | GSAP | Anime.js for small modules |
| React layout transitions | Motion | CSS transitions + GSAP |
| 3D globe | COBE | react-globe.gl / Three.js |
| Data-rich 3D scene | React Three Fiber + Drei | raw Three.js |
| Shader/texture transition | OGL | Three.js shader material |
| Logo/icon/mascot animation | Rive | Lottie |
| Figma-to-MG animation insert | Jitter | Lottielab / SVGator |
| Recolor/edit downloaded Lottie | Lottielab | SVGator |
| AE-exported vector asset | Lottie / dotLottie | Rive if interactive |
| Interactive Lottie states | dotLottie state machines | Rive state machines |
| Programmatic HTML video | HyperFrames | Remotion |
| React video template variants | Remotion | HyperFrames |
| Diagram/explainer video | Motion Canvas | HyperFrames SVG + GSAP |
| Precise technical diagram video | Manim | Motion Canvas |
| Cinematic keyframed 3D | Theatre.js + Three/R3F | GSAP camera timeline |
| Designer-created 3D object | Spline export | R3F / Three.js |
| SVG line draw | Vivus | GSAP DrawSVG / Anime.js |
| SVG manipulation | SVG.js | Snap.svg |
| MG click burst | mo.js | GSAP + SVG shapes |
| Kinetic typography | SplitType + GSAP | Motion text components |
| Scroll-capture website shot | Lenis + GSAP | native scroll + Playwright |

## How To Apply To The Current Cowork Demo

Immediate upgrade path:

1. Replace the CSS globe with COBE or React Three Fiber.
2. Rebuild major UI surfaces from shadcn-style primitives and project tokens.
3. Keep GSAP as the master timeline.
4. Replace hand-made logo/opening motion with a Rive or Lottie asset.
5. Use Magic UI/Aceternity only for selected effects: border beam, animated list, community wall, or globe reference.
6. Render with HyperFrames or current Playwright/FFmpeg path after static hero-frame QA.

Do not add all libraries at once. Choose one library per missing capability and keep the visual language coherent.
