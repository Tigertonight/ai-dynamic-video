# Product UI Foundation For Promo Videos

Use this reference when a generated product video looks more like abstract promo cards than a clear product system, or when the user says the interface is weak, confusing, low-quality, or hard for viewers to understand.

## Core Lesson

Do not start a product promo video from decorative scenes. Start from a credible product interface model.

The strongest sequence is:

```text
real frontend/product code
-> product routes and user workflows
-> component inventory
-> system UI skeleton
-> static hero frames
-> motion timeline
-> video render
```

If no real frontend code or screenshots are available, mark the UI as reconstructed and keep it conservative.

## Product UI Foundation Gate

Before writing animation code, answer these questions:

- What is the product category? Console, editor, dashboard, marketplace, agent workspace, community, school, CRM, docs tool, design tool, etc.
- What are the primary user objects? Account, prompt, file, task, artifact, project, community work, lesson, report, deployment.
- What are the main routes or views?
- What does the user actually do in each view?
- What is the proof object in each beat?
- Which components make the product believable?

If these cannot be answered, do not build a full promo composition yet. Build a UI foundation study first.

## Required UI Skeleton For Product Videos

For SaaS, internal tools, AI workspaces, dashboards, and community products, prefer a recognizable system skeleton:

- App shell: sidebar, topbar, breadcrumbs, search, user/status area.
- Navigation: clear current route and neighboring routes.
- Data/proof: tables, lists, cards, logs, counters, filters, status badges.
- Work surface: editor, canvas, preview, chat/prompt, queue, inspector, detail panel.
- State: empty, loading, running, success, error, published.
- Action: one visible CTA per beat.
- Output: generated artifact, saved item, publish card, report, or shared work.

Avoid invented floating cards unless the product itself uses that pattern.

## Component Strategy

When a frontend project is available:

1. Inspect package/framework: React, Next, Vue, Tailwind, shadcn/ui, Radix, Ant Design, MUI, Chakra, custom design system.
2. Run or inspect the app routes.
3. Capture real screens or reconstruct screens from real components.
4. Reuse product CSS tokens, spacing, radius, type, and components whenever possible.
5. Only add cinematic wrappers after the product surface is readable.

When no frontend project is available:

- Use shadcn-like primitives for app UI: `Button`, `Badge`, `Card`, `Tabs`, `Table`, `Command`, `Progress`, `Sheet`, `Dialog`.
- Use a quiet operational interface, not a landing-page hero style.
- Keep cards rectangular and dense enough to look like software.
- Use real labels and domain-specific objects, not generic placeholder blocks.

## Shot Design From UI

Each shot should have:

- Product surface: the actual route or reconstructed route.
- Primary object: the thing the viewer should understand first.
- Action: what changes because the user/AI acts.
- Proof: the output or state that confirms the claim.
- Transition object: the element that carries meaning into the next scene.

Example:

| Beat | Product Surface | Primary Object | Action | Proof | Transition Object |
| --- | --- | --- | --- | --- | --- |
| Claim account | Account Hub | Tool table row | Click claim | status becomes ready | claimed tool row |
| Generate work | Workbench | Prompt + files | Run task | queue progresses | task card |
| Edit artifact | Studio canvas | Generated artifact | Adjust controls | artifact changes | artifact preview |
| Publish | Deploy pipeline | Publish card | Build/publish | live card | published work card |
| Community | Knowledge base | Featured work | Save/share | indexed item | community card |
| School | Course module | Lesson row | Join course | next session | learning node |

## Visual Quality Heuristics

Good product-video UI:

- The viewer can name the product view within 2 seconds.
- Text labels are domain-specific.
- The primary action is obvious without narration.
- Component hierarchy feels like real software.
- The proof object is larger than decorative effects.
- Motion follows the component hierarchy.

Weak product-video UI:

- Random floating cards without a route or task.
- Decorative WebGL/particles not attached to product meaning.
- A community wall appears before one work artifact is understood.
- The cursor moves without changing a real module.
- Labels are generic: "card", "item", "metric", "panel".
- The frame would be impossible to use as actual software.

## Motion After UI

Once the UI skeleton works:

- Use GSAP for master timeline and semantic cursor movement.
- Use Motion/Framer Motion only when animating React component states.
- Use Lottie/Rive for small state assets: loading, success, status, logo, icon.
- Use COBE/Three/R3F for a real hero object only when the product concept needs it.
- Use Magic UI/Aceternity/React Bits as pattern inspiration, not as a substitute for product structure.

## QA Checklist

Pause every 2 seconds and ask:

- What product view am I looking at?
- What user object is being acted on?
- What changed in the UI?
- What proof is visible?
- Is the motion improving comprehension?
- Would this frame make sense if the headline were removed?

If the answer is unclear, fix the UI foundation before adding animation.
