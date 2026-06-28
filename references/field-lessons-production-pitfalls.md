# Field Lessons — Real Production Pitfalls (battle-tested)

> Hard-won lessons from shipping real product launch films in the OpenClaw sandbox.
> These are NOT theory — each one cost a failed iteration. Read before starting a product promo
> that uses a real product's brand/UI, and before reporting any film as "done".

---

## 0. The #1 lesson: start from the product's OWN visual language, not your guess

**Failure mode (cost 3 full rebuilds):** Inventing colors, fonts, window chrome, layout, and slogans
"in the spirit of" the product. Looks plausible in isolation, but the product owner immediately reads it
as "this is just a rewrite of generic elements, not MY product."

**Do this instead — extract the real design system before any animation:**
1. Fetch the live site HTML **and** its linked CSS (`styles.css` etc.), not just hero screenshots.
   - Sandbox: `requests` auto-uses the MITM proxy (`HTTPS_PROXY=http://127.0.0.1:3128`). Direct `curl` may hang.
2. Pull the real `:root` design tokens verbatim — exact hex for surfaces/ink/brand/status, exact radii, exact shadows.
   ```bash
   sed -n '/:root/,/}/p' styles.css
   ```
3. Pull real component CSS (window/sidebar/composer/cards/status-bar) and **port it**, don't redraw it.
4. Pull the real font stack (Google Fonts `<link>` → which families/weights). Reproduce it (see §1).
5. Pull real copy verbatim: slogans, example prompts, status strings, feature blurbs. Don't paraphrase.
6. Look for the product's OWN motion/brand assets — e.g. a sprite logo animation JS, frame sequences,
   easter-egg prompts. These are gold: they carry the product's personality far better than anything you invent.

**Litmus test:** If you swapped your film's colors/fonts/copy with the real site side-by-side and they
don't match pixel-for-pixel on tokens, you're still guessing. Go back to the CSS.

---

## 1. Fonts MUST be localized for sandbox rendering (or everything is tofu/wrong)

The headless-Chrome render box has NO internet and only system fonts (DejaVu / Noto CJK). Any web font
referenced by name only renders as a fallback (wrong, often tofu □ for missing glyphs). The product's
**typographic identity** (e.g. a serif display face) is half its premium feel — losing it guts the film.

**Fix — download woff2 and embed `@font-face` with local paths:**
```python
# 1) get the Google Fonts CSS2 with a desktop UA (returns woff2 urls)
ua={'User-Agent':'Mozilla/5.0 ... Chrome/120 Safari/537.36'}
css=requests.get('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&...&display=swap',headers=ua).text
# 2) keep ONLY the `/* latin */` @font-face blocks (skip latin-ext/cyrillic/vietnamese to stay light)
# 3) download each woff2, rewrite url() to './fonts/<file>.woff2', write a local fonts.css
```
Then `@import './assets/fonts/fonts.css'` in the composition, and gate `__ready` on `document.fonts.ready`.
**Always render a 1-frame font smoke-test first** (serif/sans/mono sample on the real bg color) before
committing to a full render — catches tofu/fallback in seconds, not after 1800 frames.

---

## 2. Pointer / cursor motion must be human, never linear

Product-manager-grade reviewers spot fake motion instantly. Two specific complaints that came up:

- **"moves slowly / too linear"** → A real hand: accelerates, fastest mid-stroke, hard-decelerates into
  the target, slight overshoot + settle, along a **curved** path, with tiny hand-jitter that fades at the end.
  - Use a `humanMove(p0,p1,t,seed)` helper: ease-out-back-soft speed profile + perpendicular bezier bow
    (sign/size from seed) + micro `sin/cos` jitter `*(1-t)`. Total reach time ~0.6–0.8s, NOT 2s.
  - **Banned:** `EASE.inOut` over >1.5s for a pointer, and pure straight-line lerp for travels >120px.
- **"one moment it's a black cursor, next a red dot"** → Never let two "primary action symbols" coexist
  (a real cursor AND a narrative symbol like an energy dot). Either:
  - keep ONE symbol the whole film (preferred — see §3), or
  - **hand off**: cursor presses → fades out in 0.2–0.3s → narrative symbol bursts from the same point.
    Overlap window ≤0.2s. Express the click via a button press/pulse, not a second pointer.

## 3. A single through-symbol should PERSIST, not blink in/out

If the film uses one connecting symbol (energy point / spark / highlight) as the narrative thread, the
owner may want it **always visible** (`opacity` floored ~0.85, never 0). It only changes position / size /
form (cursor → progress dot → flow light → bloom), driven by one cross-scene keyframe table `sparkAt(f)`.
- Long hops (>120px) use `humanMove`; short hops/press dips use smooth `interp`.
- It can wake from the logo, press the CTA itself (no separate cursor), flow through the workspace,
  split (clone into N for branches), reconverge, and return to the logo to close the loop.

---

## 4. Edge fringe on cut-out / sprite assets (the "dirty edges")

Cut-out PNGs/webp (esp. pixel-art sprites lifted from a dark bg) often keep **opaque but dirty** edge
pixels — a green/black anti-alias halo. `alpha` is 255 so it's not "semi-transparent fringe"; it shows as
a grimy outline on a light canvas (#FBFAF7). 0% semi-transparent does NOT mean clean.

**Diagnose:** composite on magenta `(255,0,255)` and zoom 6–7× — halo pops instantly.

**Fix — edge-erode dirty pixels (keeps body intact):**
```python
# for each OPAQUE pixel that is an EDGE pixel (8-neighborhood touches alpha==0):
#   lum = 0.299R+0.587G+0.114B
#   greenish = G>R+18 and G>B+18
#   if lum<70 or greenish:  -> set transparent
# run 1–2 erosion passes to clear 2px-thick rings; ALWAYS back up originals first.
```
Verify by compositing before/after on BOTH magenta (fringe) and the real cream bg (final look), zoomed.
Confirm the character body (gradients, colors, key shapes) is undamaged — 2 passes can over-bite, check.

---

## 5. Preview loop must be gated to `?preview=1`

A rAF preview loop left always-on will overwrite `window.__setTime(frame)` during deterministic render →
intermittent blank/half frames → QA flags JUMP. Gate it:
```js
if(/[?&]preview/.test(location.search)){ /* rAF loop */ } else { window.__setTime(0,FPS); }
```

## 6. Inline SVG only for burned-in icons

Emoji (🔒◎⚗⌥▤◷⚒ …) render as tofu in the sandbox's DejaVu/Noto and bake permanently into frames.
Use inline `<svg>`. Safe literal glyphs in DejaVu: `→ ● ✓ ✦`.

**Make it a build-step, not a hand chase (tob-ai pattern).** On a 22-segment film, emoji were scattered
across every segment's html/build/tl strings. Don't hunt-and-replace by hand. Build a tiny `icons.py`:
- `P = { 'hospital': '<path d=…>', 'bank': …, 'robot': …, … }` — one monochrome SVG path body per concept
  (`fill:none;stroke:currentColor;stroke-width:1.8`, so each icon inherits the parent text color & scales
  with `font-size` via `width:1em;height:1em;vertical-align:-0.14em;display:inline-block`).
- `EMAP = { '🏥':'hospital', '🤖':'robot', … }` — emoji char → icon name (include the U+FE0F variation
  selector forms, e.g. `'❤️'` AND `'❤'`).
- `emoji_to_svg(html)` — regex-replace emoji by **descending length** (multi-codepoint sequences first).

Then in `gen.py`, AFTER loading segments and BEFORE assembling film.html, sweep every field:
```python
E2S = icons.emoji_to_svg
for sid in SEG:
    for k in ('html','build','tl','amb'):
        if SEG[sid].get(k): SEG[sid][k] = E2S(SEG[sid][k])
```
Verify zero residue: `grep -oP '[\x{1F000}-\x{1FAFF}\x{2600}-\x{27BF}]' film.html` → empty.
For **concrete** objects (a shoe, a specific product) hand-drawn paths read as "不像" — pull a Twemoji
vector and recolor it monochrome instead (see explainer doc D13).

## 7. QA expectations for sprite / per-frame content

Frame-stepped pixel sprites and many simultaneously-animating UI elements legitimately raise `meanΔ`
and add some `STUTTER` frames in `qa-motion-smoothness.mjs`. As long as **JUMPS=0, FREEZES=0** and the
grade is A/B, that's fine — don't chase a low meanΔ at the cost of killing real motion. Always still
eyeball one frame per scene for blanks / tofu / fringe / wrong fonts.

## 8. Deliver web-clickable links, not sandbox paths

Never hand the user `tmp/.../out.mp4` or a raw CDN `.mp4` (browser treats it as a download). Wrap the mp4
in a tiny HTML `<video autoplay loop muted controls>` player page, upload that to CDN, give the page URL.

## 9. Render big films in background + poll — BUT beware idle throttling

1800–2700+ frames exceeds a session turn. Two failure modes, opposite fixes:
- **Polling killed ≠ render dead** — re-check `ls frames|wc -l`, not the poll session's exit.
- **Detached render gets throttled to ~0.2-0.4 fps while the session is idle** (tob-ai burned a whole
  session on this). A 5-60s benchmark looks fast *because the measuring exec keeps the session hot*; once
  the turn ends, the sandbox suspends the background process. **Fix: render FOREGROUND in explicit
  frame-range segments** (`--start/--end` into the same out dir), each a long-`timeout` foreground `exec`,
  so the session stays active for the whole render. Don't downscale resolution to fight what is actually
  throttle — tob-ai shipped full 1920×1080 once it switched to foreground-segment rendering. (See explainer
  doc D9b / D14.)

## 9b. Performance: kill backdrop-filter / mix-blend-mode before a full render

`backdrop-filter:blur()` and full-screen `mix-blend-mode` recomposite every frame and can 3-4× your render
time at the SAME resolution. Replace blur'd glass with solid translucent bg, drop blend modes (grain →
plain low-opacity overlay). tob-ai: 0.45 → 2.16 fps after removing them. Grep gen.py CSS for these before
committing to a multi-thousand-frame render. (See explainer doc D14.)

## 10. Pacing default

Launch/brand films default to ~90s (per-feature 11–14s + 2s breathing camera moves, no hard cuts/black).
Drop to 60/30s or 9:16 only when the user explicitly wants a short/social cut. When in doubt about length,
ask — but bias long for "launch film" feel.

## 11. Product promo "70分 trap": polished motion ≠ a film that lands

The Vercel A/B demo (2026-06-28) scored **70/100** from the user. Verbatim: *"动效整体都OK的，但是
内容不够吸引人，缺少故事动线，时长也比较短，也缺少一些核心产品界面的内容。"* Motion craft was fine;
the **content** failed. This is the single most common product-promo failure mode and it is NOT a motion
problem — it's a **pre-production** problem. The cure is upstream of any GSAP.

What went wrong vs the fix:

| Symptom (what 70分 looks like) | Root cause | Fix (do this BEFORE coding scenes) |
| --- | --- | --- |
| "缺少故事动线" — scenes feel like a feature checklist | No narrative spine; each scene proves a feature in isolation, no tension→resolution | Write a **one-sentence story** with a protagonist + stakes first. Every scene must advance THAT story, not just demo a feature. See story-spine recipe below. |
| "内容不够吸引人" | Generic abstract visuals (terminal, globe, bar counters) — viewer has seen these 100×; nothing specific to remember | Anchor on a **concrete, specific scenario** (a real person shipping a real thing) + at least 2-3 **real product UI** surfaces, not abstract icons. |
| "缺少核心产品界面" | Built abstract metaphors (glowing globe, generic stat cards) instead of the actual product's screens | The launch-grammar's whole point is **UI as the hero**. Mock the real product UI at component-level fidelity (the editor shell, the real panels). Abstract bg is the *metaphor layer behind* the UI, never a substitute. |
| "时长比较短" (52s) | Defaulted short; §10 says bias long for launch feel and I ignored my own skill | Launch films want **90-150s**. 52s can't fit setup→tension→payoff→scale→close. Budget 8-12 scenes × 11-15s. |

### The story-spine recipe (do this first, it's 10 minutes and saves the whole film)

A product promo is not "here are our features." It's a **micro-story**:

```text
1. A protagonist (a named-feeling user: "一个独立开发者，周五晚上")
2. wants something (ship an idea before the weekend)
3. but hits friction (old way: servers, configs, downtime)
4. discovers the product (the turn — product enters as the answer)
5. and the product visibly solves it, step by step (THIS is where real UI shows)
6. payoff: the outcome they wanted, now bigger than expected (scale wall)
7. brand close (collapse into one line)
```

Map that onto the launch-grammar shot list (`product-launch-motion-grammar.md`). The grammar gives you the
SHOTS; the spine gives you the REASON each shot exists. Without the spine you get the 70分 demo: correct
shots, no soul.

### Real-UI-first checklist (the "核心产品界面" fix)

Before building scenes, list the **3-5 real product screens** the film must show, and build each as a
component-level mock (see `product-ui-foundation-for-video.md`). The abstract/atmospheric layer is
*supporting cast*. If a viewer can't point at the screen and say "that's the product," the film failed its
job. Ratio of thumb: **≥60% of scene-time should feature recognizable product UI**, not abstract motion.

### Theme/skin is cheap; story is the work

The same demo proved skinning (dark↔light, Vercel↔Feishu) is a `theme.py` token swap — trivial. **That
means visual polish is the easy 70%.** The hard, score-moving 30% is story + real UI + duration. Spend
pre-production budget there, not on a fifth glow color.

