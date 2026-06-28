# Explainer / Vector Frame-Driven Film — Method & Debug Playbook

**When to read:** building a **科普/解说/原理动画/介绍片** that is mostly **SVG vector diagrams**
(camera optics, how-X-works, process flows, concept explainers) rendered frame-by-frame to MP4,
**not** a real-product-UI promo. This is the battle-tested playbook from the `cam-explainer` project
(相机成像原理科普片: 0→16段→120s→最终 116s 交付，多轮纠错). Read it BEFORE writing the generator,
and re-read the **Debug Playbook** the moment any listed symptom appears — every entry below cost a
debug cycle and is now a one-shot-avoidable mistake.

> ⚡ **If you only do one thing to cut re-spins: run the §7 "PM-eye pre-preview visual pass" (V1-V9) on
> abstract frames BEFORE sending preview #1.** agent-arch v2.6 wasted ~12 review rounds on alignment /
> font-size / premature-reveal / stray-motion细节 that V1-V9 would have caught in one self-pass.

---

## 0. What makes explainer films different from product promos

| | Product promo (field-lessons.md) | Explainer / vector film (THIS doc) |
|---|---|---|
| Visual base | real product UI / screenshots / brand tokens | hand-built **SVG diagrams** (lenses, blades, rays, sensors…) |
| "Camera" | cinematic moving virtual camera, depth, parallax | **FIXED camera** — the subject (entity) animates, not the frame |
| Star of motion | cursor / through-symbol crossing real UI | the **explained entity** (iris blades open, shutter curtains, ray draws on) |
| Transitions | shared-element / FLIP across scenes | **plain cross-fade** between fixed-position scenes |
| Narrative | feature → proof | **hook question → reveal step by step → callback** |

If you catch yourself adding a panning/zooming virtual camera to an explainer, STOP — users repeatedly
reject "镜头平移没信息量". Spend the entire motion budget on the entity being explained.

---

## 1. Production chain (proven order)

```
hook-driven script (narrative spine)         → SCRIPT_vN.md
  → segment list with per-segment ONE concept (S0..Sn)
  → probe EACH new mechanism standalone      → probe*.html  (see §2)
  → single Python GENERATOR assembles film   → gen.py → film.html  (see §3)
  → background frame render + poll            → render-frames.mjs
  → per-segment spot-check abstract           →抽帧拼图 PIL (see §4)
  → encode + CDN web player                   → encode.sh + upload
```

Key discipline: **never hand-edit `film.html`.** It is a build artifact. All edits go into `gen.py`,
then regenerate. (We backed up each milestone: `gen.v3narr.py`, `gen.v4paced.py`, etc.)

---

## 2. Narrative spine is the soul (the single biggest quality lever)

A "目录式知识罗列" explainer self-scores ~6.5/10. The jump to 8 is a **narrative through-line**:

- **Hook (S0):** a concrete tension the viewer feels. cam-explainer: *"为什么手机拍夜景糊成一团，
  相机却能拍下清晰银河？"* (left blurry phone shot vs right sharp Milky Way).
- **Reveal:** every knowledge segment serves the hook. Phrase captions to point back at the spine
  ("想抓住更多光？" "夜里能积攒的光" "在黑夜里抓住光" "被驯服的光").
- **Narrative nodes:** plant 2-3 "破案" moments (exposure-triangle = first synthesis; sensor =
  light-becomes-photo; final = full answer).
- **Callback (Sn):** answer the hook with first-frame imagery returning (银河 returns + 落版 tagline).

Order segments by **logic, not by checklist.** Users flagged "曝光三角不该放最后" — move a synthesis
segment to the MIDDLE right after the parts it summarizes (aperture/shutter/ISO → triangle), not the end.

---

## 3. Generator architecture that survives reorder & re-pacing

The single most useful structural decision: **scene-key driven**, not index-array driven.

```js
// ONE source of truth for order & duration:
const ORDER = ['s0','s1','s2',/*…reordered freely…*/'s17'];
const DUR_S = { s0:6.5, s1:6.5, /* … per scene … */ };
const FADE  = 0.35;
const START = {}; let acc=0;
for (const id of ORDER){ START[id]=acc; acc+=DUR_S[id]; }
const DUR = acc;                          // total auto-computed
function ST(id){ return START[id]; }
function SEG_END(id){ return START[id]+DUR_S[id]; }
function inSeg(id){ return sec>=START[id] && sec<SEG_END(id); }
function seg(id){ return sec-START[id]; }  // local time within a segment
```

- `applyCam`, `ambient`, `SUBS`/`subAt`, and BUILD all key off **scene id** (`inSeg('s4')`), never a
  positional index. Reordering = edit only `ORDER`/`DUR_S`; DOM, timelines, captions all follow.
- Keep BUILD's existing `tl(T[N-1])` calls working by mapping: `const T = ['s1'..'sN'].map(ST)` — so the
  timeline-N→scene-sN binding is stable even after reorder.
- Build segments **lazily** and drive everything from one `window.__setTime(frame,fps)` that: builds
  once → `applyCam` (opacity fades) → anime `tl.seek(ms)` → GSAP `gtl.time(sec)` → `ambient(sec)` → `subAt(sec)`.

---

## 3b. Reusable helper toolkit (paste into gen.py — battle-proven on ontology-ecommerce-explainer)

A handful of small helpers kill the most common explainer re-spins (invisible titles, dead-static look,
PPT feel, unreadable icons). Carry them forward into every new explainer.

**`secTitle(d,t0,text,opt)` — section title that ALWAYS animates in.** Fixes the classic
`.title{opacity:0}` bug where anonymous `mk(d,'title',…)` calls never get a GSAP tween so the whole
film's titles stay invisible. The helper *creates + animates* in one call so you can't forget the tween.
```js
function secTitle(d,t0,text,opt){opt=opt||{};
  const css={top:(opt.top||'140px'),fontSize:(opt.fs||'48px'),color:opt.color||C.INK};
  if(opt.pos==='center'){css.left='0';css.right='0';css.width='1920px';css.textAlign='center';}
  else css.left=opt.left||'160px';
  const el=mk(d,'title',text,css);
  gtl.fromTo(el,{y:-18,opacity:0},{y:0,opacity:1,duration:.6,ease:'expo.out'},t0+0.15);
  return el;}
```

**Atmosphere layer `#bg` + breathing camera — the anti-PPT kit.** A dead-black static stage reads as a
slide deck. Add (1) a `#bg` layer with 2-3 big blurred color blobs (`filter:blur(130px)`, low opacity
.13–.22) + a very faint dot grid, drifting on absolute time; (2) a per-scene "breathing camera" in
`ambient(s)` that gives the active `.scene` root a tiny `translate` + a `scale` that settles 1.014→1.0 on
entry. Every screen gets slow life without any element carrying false semantics.
```js
// in ambient(sec): drift blobs by absolute time, settle-zoom the active scene
g1.style.transform=`translate(${Math.sin(sec*0.13)*40}px,${Math.cos(sec*0.10)*30}px)`;
const p=(sec-START[id])/DUR_S[id], zoom=1.014-0.014*Math.min(1,p*3);
sceneRoot.style.transform=`translate(${Math.sin(sec*0.25)*8}px,${Math.cos(sec*0.2)*6-p*10}px) scale(${zoom})`;
```
Keep blobs subtle (too bright steals focus). Camera drift on the `.scene` ROOT, GSAP tweens on CHILD
elements — no transform fight. (memory `feedback_global_svg_rule_breaks_icons_and_anti_ppt_kit`)

**`flowDot(svg,ax,ay,bx,by,col,startAt,opt)` — light pulses traveling along a connector.** Makes a static
node graph feel alive (data flowing through relationships). Under a paused timeline, `repeat:-1 yoyo` loops
correctly because `.time(s)` modulos automatically.
```js
function flowDot(svg,ax,ay,bx,by,col,startAt,opt){opt=opt||{};
  const g=document.createElementNS('http://www.w3.org/2000/svg','circle');
  g.setAttribute('r',opt.r||5); g.setAttribute('fill',col);
  g.setAttribute('opacity','0'); g.style.filter='drop-shadow(0 0 8px '+col+')';
  svg.appendChild(g);
  gtl.fromTo(g,{opacity:0},{opacity:1,duration:.4},startAt);
  gtl.fromTo(g,{attr:{cx:ax,cy:ay}},{attr:{cx:bx,cy:by},duration:opt.dur||1.6,
    ease:'sine.inOut',repeat:-1,yoyo:true},startAt+(opt.delay||0));
  return g;}
```
Store node coords when drawing edges (`paths.push([pathEl,A,B])`) so you can feed flowDot the real
endpoints. Stagger `startAt`/`delay`/`dur` per edge and cycle 2-3 brand colors so the mesh shimmers.

**`heelIcon()` / emoji-vector icons for concrete objects.** See D13 — concrete real-world objects
(shoe, car, building) use a recolored emoji vector wrapped in a tiny helper, never a hand-drawn path.
Hand-author only abstract glyphs (check/arrow/brain/knot).

---

## 4. QA without watching video: per-segment spot-check abstract

You cannot watch an mp4 in this environment. Verify with **PIL contact strips** keyed off `START[]`:

```python
# abstract every segment's first-frame (entrance) AND mid-frame (animation done)
for s in ['s13','s14','s15']:
    grab(START[s]+0.05, f'{s}入场')   # entrance: draw-on elements must NOT be fully shown yet
    grab(START[s]+3.5,  f'{s}中段')   # mid: entity animation completed
```

Two abstracts catch most bugs: **segment-first-frame** (catches "flash on load", wrong initial state)
and **dense-frame strip every 0.1s** around a fast action (catches a shutter open/close that 0.5s
sampling would miss). Always label frames with the absolute frame number for re-render targeting.

---

## 5. Incremental re-render (don't re-render the whole film for one segment)

`render-frames.mjs` supports `--start <frame> --end <frame>` writing into the **same** out dir. After a
fix touching only s10 & s13, recompute their frame ranges from `START[]`×fps (pad ±0.4s for fades),
re-render just those, then re-encode. A 116s film re-render is ~35 min; a 2-segment patch is ~2 min.

```bash
node render-frames.mjs --html ./film.html --out ./frames --fps 30 --duration 116 \
  --width 1920 --height 1080 --start 2180 --end 2358   # just s10
```

---

# DEBUG PLAYBOOK — read the moment a symptom appears

These are the exact failures hit on cam-explainer. Each is now one-shot-avoidable.

### D1. SVG element scale/translate/rotate jitters or doesn't work → it's anime.js. Use GSAP.
**Symptom:** an SVG `<ellipse>`/`<rect>`/`<circle>` "异常放大缩小 / 忽大忽小抖动 / 突然移位 / 完全不动"
under the seeked render.
**Root cause:** anime.js driving SVG **transform** (scaleX/Y, translate, rotation) is **unreliable in
seek mode** — per-frame the composited transform matrix reads inconsistently.
**Fix (iron rule):** SVG element **transforms must be driven by GSAP**; anime.js may only touch SVG
**opacity / attr (cx,cy,r) / stroke-dasharray**. Use GSAP `svgOrigin:'cx cy'` so the transform origin
doesn't drift. Don't trust "small scale should be fine." Don't drive one element with both libs.
*(Hit twice: shutter curtain `<rect>` y-move, then lens `<ellipse>` scaleY.)*

### D2. A draw-on line / ray FLASHES fully visible on load, then disappears and redraws.
**Symptom:** "光线一开始被加载出来，一瞬间消失，又重新绘制" — most visible on scene entry.
**Root cause:** the element's hidden initial state is set **only by JS** (`g.set('#ray',{drawSVG:'0%'})`).
The browser paints the full HTML element first; the JS `.set()` hides it one frame later → a flash.
**Fix:** bake the hidden state into **HTML**, not JS only.
- `<path>`: write `stroke-dasharray="0 <big>"` directly in the HTML (e.g. `"0 1400"`).
- `<line>` (length unknown for dasharray): add `style="visibility:hidden"` in HTML, then GSAP
  `.set(el,{drawSVG:'0%',visibility:'visible'})` flips it visible while still 0%-length.
- Generalizes to **anything hidden only by JS** (also `opacity:0` entities): set the initial state in
  HTML/CSS so frame-0 never leaks the full element. Self-check by grabbing each segment's FIRST frame.

### D3. A stray dot/symbol gets stranded in a corner after its motion-path animation.
**Symptom:** "右下角出现一个类似鼠标的能量点" lingering long after its segment.
**Root cause:** anime.js `createMotionPath` called **multiple times / in seek mode** can leave the element
parked at the path end with opacity still on.
**Fix:** for a continuously-moving particle, drop anime motionPath; drive it **programmatically in
`ambient()`** via `path.getPointAtLength(k*len)` each frame, and **force `opacity=0` in the last ~0.4s
of its segment** (`if(t>segLen-0.4) el.style.opacity=0`). Programmatic ambient is also the reliable way
to do one-shot keyframes (see D4).

### D4. A one-shot keyframe (flash/定格) set via anime timeline position never fires.
**Symptom:** a white flash `a16.add('#flash',{opacity:[0,0.9]}, 9.4)` simply doesn't happen.
**Root cause:** anime v4 timeline **position-parameter one-shots at the tail are unreliable under seek**.
**Fix:** drive it programmatically in `ambient()` with hand-computed time windows:
```js
const fl=$('#flash'); let o=0;
if(t>=9.4 && t<9.55) o=(t-9.4)/0.15*0.92;          // ramp up
else if(t>=9.55 && t<10.25) o=0.92*(1-(t-9.55)/0.7);// ease down
if(fl) fl.style.opacity=o;
```

### D5. anime.js silently ignores a GSAP CustomEase → whole timeline dies.
**Symptom:** an entire anime timeline (e.g. shutter `a4`) does nothing.
**Root cause:** `CustomEase.create(...)` returns a **GSAP** object; passing it to anime's `ease` is
ignored and the timeline silently no-ops.
**Fix:** anime eases are **strings** (`'out(4)'`, `'inOut(3)'`). CustomEase is GSAP-only.

### D6. "Long static / 冻死" stretches — video feels slow and lifeless.
**Symptom:** user: "停顿久 / 静止画面多 / 节奏弱". Timelines finish, then nothing moves.
**Fix:** an `ambient(sec)` layer called EVERY frame **after** all timeline seeks, adding `Math.sin`-based
micro-motion to entities (breathing scale, ray pulse, photon shuttle, pixel twinkle). Trig-driven →
different value every frame → never freezes, no timeline queueing. Also compress segment durations
(we went 120s→34s→…), and remove static tails.

### D7. Subtitle pace mismatched to scene cuts (the pacing self-check).
**Symptom:** subtitles flick by unreadable, OR scene cuts before the line is read.
**Root cause (our bug):** an auto-rebalance that spread **sentence START times** evenly squeezed the
**last** sentence of each segment to <1s. Wrong axis.
**Fix:** allocate each line a **display duration** first (CN ≈ 5 字/s + ~0.5s base, floor ~1.6s, cap
~3.0s), then let the **segment length follow** (DUR_S = sum of line durations + lead/tail). Don't fix
segment length first and cram lines in. Build a checker: per line `字数/读速` vs actual on-screen dwell,
list every "紧" line; target zero (border cases ok).
- If the film **will** get TTS voiceover later: don't finalize pacing from the silent version. Generate
  TTS, measure real per-line audio length, then set DUR_S from that. (See `audio-sound-design-and-sync.md`
  + memory `feedback_explainer_pacing_driven_by_tts.md`.)

### D8. CJK text renders as a vertical column / per-char stack.
**Fix:** every CJK title/label/caption layer needs explicit `white-space:nowrap` + enough width.

### D9. Background render looks "killed" but isn't.
**Symptom:** a polling `sleep N; ls; grep done` command gets SIGTERM; you think render died.
**Fix:** the **poll** session was killed, not the detached render PID. Re-check with a fresh
`ls frames | wc -l` / `tail render.log`. Render big films detached (`… > render.log 2>&1 &`) and poll
with generous `yieldMs` / `process(action=poll, timeout=…)`, not tight loops.

### D9b. Detached/background render gets THROTTLED to a crawl when the session goes idle. ⚠️ (tob-ai project, cost the whole session)
**Symptom:** a benchmark/spot measurement shows a healthy fps (e.g. 2.16 fps), but the actual sustained
throughput is ~5-10× slower (0.17-0.4 fps). You poll after 25-30 min and find only ~600/6984 frames done,
ETA balloons to hours. The render isn't dead (D9) — it's **suspended/throttled**.
**Root cause:** the OpenClaw sandbox **aggressively throttles/suspends background (`nohup … &disown` /
`setsid`) processes while the agent session is idle** between turns. Spot measurements look fast precisely
*because* the measuring `exec` makes the session active for those seconds, so the render isn't throttled
during the sample → you get a misleading benchmark. The moment the turn ends, throttle kicks in.
**Fix (the one that actually shipped tob-ai @ full 1080p):** **render in the FOREGROUND inside a single
long `exec`** (NOT detached), with a generous `timeout`/`yieldMs` so the session stays active for the whole
render. For films too long for one turn, **render in explicit frame-range segments back-to-back**, each a
foreground `exec` writing into the SAME out dir:
```bash
# segment the film; each exec is foreground (keeps session hot → no throttle)
node render-frames.mjs --html ./film.html --out ./frames --fps 30 --duration 232.8 \
  --width 1920 --height 1080 --start 0    --end 2900    # turn 1 (foreground, long timeout)
node render-frames.mjs --html ./film.html --out ./frames --fps 30 --duration 232.8 \
  --width 1920 --height 1080 --start 2900 --end 5800    # turn 2 (resume into same dir)
node render-frames.mjs ...                --start 5800 --end 8143   # turn 3 …
```
This kept full 1920×1080 @30fps viable (we almost needlessly dropped to 720p chasing the phantom slowdown
— the slowdown was throttle, NOT pixel count). **Never trust a 5-60s benchmark for sustained background fps
in this sandbox.** Measure sustained fps over a real multi-minute foreground window, or just render
foreground in segments and watch `ls frames|wc -l` climb between segments.

### D10. `ffprobe: command not found` / encode tooling not on PATH.
**Fix:** ffmpeg lives at `~/.openclaw/workspace/.bin/ffmpeg` (run `scripts/setup-ffmpeg.sh` once). Use the
full path; for metadata use `ffmpeg -i film.mp4 2>&1 | grep Duration` instead of ffprobe.

### D11. User says "make element X static / 别动了" but you can't find what's animating it.
**Symptom:** "这个图标/节点一开始有个动态，调成静止吧" — but ambient() has no code for it.
**Root cause hierarchy (check in THIS order):** ①the element's **entry `add`** (`scale:[0.6,1]` +
`stagger`) is the #1 culprit — entrance pop/scale reads as "it's moving"; ②`ambient(sec)` Math.sin
micro-motion; ③per-frame `if(inSeg)` driver. Most "make it static" requests are ①, not ②.
**Watch the selector trap:** a legacy selector like `add('.s0left circle', ...)` written for an old SVG
layout can still take effect on the **container** (`#s0left`) after you migrated nodes to glass divs —
"looks like it won't match but it animates the whole group."
**Fix:** decide by semantics — if the element is **meaningful** (a real node/card), delete ONLY the entry
animation (the `add(...)` line) and let it sit at default `opacity:1` static; if it's **decorative/no
semantic** (stray dot/流光), delete element + animation both (see memory `feedback_no_semantic_motion_delete`).
**Locate "what's moving" fast — STRIP method:** render consecutive frames across the entry window
(0/5/10/18/27/40), crop the SAME suspect region from each, paste into one horizontal strip, eyeball the
trajectory. Reveals scale vs shift vs stagger in one glance — an order of magnitude faster than reading
code or staring at single frames.
```python
crops=[Image.open(f'chk/{f:07d}.png').convert('RGB').crop((x0,y0,x1,y1)) for f in [0,5,10,18,27,40]]
W=sum(c.width for c in crops); out=Image.new('RGB',(W,max(c.height for c in crops)),(10,12,18))
x=0
for c in crops: out.paste(c,(x,0)); x+=c.width
out.save('chk/strip.png')
```

### D12. All inline icons jump to the top-left corner of their containers / ignore flex-centering.
**Symptom:** every `.ic`-style colored chip's SVG glyph is pinned to the corner, not centered, even though
the container has `display:flex;align-items:center;justify-content:center`.
**Root cause:** a **global** `svg { position:absolute; inset:0 }` rule — written for the full-screen
connector/wire SVG layer (`svgEl()`) — is also matching every inline icon SVG, taking them out of flow so
flex can't center them.
**Fix:** never style raw `svg{}` globally. Give the wire/overlay layer a class and scope the rule:
`svgEl()` sets `class="wire"`, CSS becomes `svg.wire{position:absolute;inset:0;...}`. Inline icon SVGs
then sit in normal flow and flex-center correctly. (memory `feedback_global_svg_rule_breaks_icons_and_anti_ppt_kit`)

### D13. A hand-drawn SVG icon of a concrete real-world object is unreadable ("看不懂/不像").
**Symptom:** you hand-author a stroke/fill path for a shoe / high-heel / specific product and the reviewer
says "这个图看着不像 X". Iterating the path by hand wastes rounds — concrete objects need real silhouette
data that's hard to eyeball in 24×24.
**Fix:** don't hand-draw concrete objects. Pull a known-good vector from an emoji set and **recolor it
monochrome** to match the dark-cinematic icon language:
```bash
# Twemoji 👠 high-heel  (U+1F460). OpenMoji / Noto Emoji are alternates.
curl -s -o heel.svg "https://cdn.jsdelivr.net/gh/twitter/twemoji@latest/assets/svg/1f460.svg"
```
```python
# recolor every fill to one light-grey so it reads as an icon, not a sticker
mono = open('heel.svg').read().replace('#292F33','#E6EAF2').replace('#DD2E44','#E6EAF2')
```
Wrap it in a `heelIcon(col,sz)`-style helper returning the inline `<svg viewBox="0 0 36 36">`. Render it on
the actual card bg and eyeball before shipping. Reserve hand-authored paths for **abstract** glyphs
(check/arrow/brain/knot) where a clean silhouette is easy; use emoji-vector source for **concrete objects**.
Note Twemoji is multi-path with brand colors — recolor ALL fills, not just the first. (memory
`feedback_concrete_object_icon_use_emoji_vector`)

### D14. Render fps tanks (1.4 → 0.4) and you blame resolution — it's expensive CSS compositing. (tob-ai)
**Symptom:** a frame-driven film renders fine but slow; you assume 1080p is the cause and start
downscaling. Real cause: a couple of per-frame-recomposited CSS properties.
**Root cause:** in headless-Chrome screenshot rendering, every frame is a full composite. The killers:
- **`backdrop-filter: blur()`** (and `-webkit-backdrop-filter`) — by FAR the worst; each blurred element
  forces a costly readback+blur of everything behind it, EVERY frame. A few `.card{backdrop-filter:blur(8px)}`
  dropped tob-ai from 1.4→0.45 fps.
- **`mix-blend-mode: overlay/screen/…`** on a full-screen layer (e.g. a grain overlay) — another full-frame
  compositing pass.
- Large `filter: blur()`, big `box-shadow` spreads, many simultaneous large opacity layers — secondary.
**Fix:** for video you almost never need real backdrop blur — replace with a **solid translucent bg**:
```css
/* before */ .card{ backdrop-filter:blur(8px); background:rgba(255,255,255,.05); }
/* after  */ .card{ background:rgba(255,255,255,.05); }            /* drop the blur entirely */
#sub{ background:rgba(8,10,16,.78); }                              /* was backdrop-filter:blur(6px) */
#grain{ opacity:.04; }                                            /* was mix-blend-mode:overlay */
```
The glassy look reads the same on a dark cinematic bg. After this, tob-ai went 0.45 → 2.16 fps at the
SAME 1920×1080. **Check expensive CSS BEFORE downscaling resolution** — grep `backdrop-filter`,
`mix-blend-mode`, `filter:blur` in gen.py first.

### D15. Element invisible / clipped after `transform:translate(-50%,-50%)` + negatively-offset children. (tob-ai s4)
**Symptom:** a card+label group positioned with `left:50%;top:Ypx;transform:translate(-50%,-50%)` plus
children at `left:-170px;top:-70px` renders shifted to a corner / partly off-screen / invisible under seek.
**Root cause:** stacking the centering transform on the wrapper AND negative-offset absolute children makes
the effective box hard to reason about; combined with an `opacity` tween it can clip or land wrong.
**Fix (iron rule for in-frame diagram elements):** position with **plain pixel-absolute coordinates** on a
1920×1080 stage. No `translate(-50%,-50%)` centering for diagram nodes; compute the top-left in px and give
the element an explicit `width/height`; children use `inset:0` or simple positive offsets.
```html
<!-- before (s4 bug): -->
<div id="s4bot" style="left:50%;top:230px;transform:translate(-50%,-50%);opacity:0">
  <div class="card" style="left:-170px;top:-70px;width:340px;height:140px">…</div>
</div>
<!-- after: pixel-absolute, child inset:0 -->
<div id="s4bot" style="left:770px;top:180px;width:380px;height:150px;opacity:0">
  <div class="card" style="position:absolute;inset:0">…</div>
</div>
```
Animate `opacity`/GSAP transforms on the wrapper freely; just don't bake a centering translate into the
static layout of a multi-child diagram group.

---

## 6. Self-check before reporting an explainer "done"

1. Narrative spine present? hook (S0) + callbacks + payoff (Sn). Not a bare TOC.
2. Fixed camera; motion is on entities; transitions are clean cross-fades.
3. Per-segment FIRST-frame abstract: nothing leaks (no flash, no stray dot, correct initial state). → D2/D3
4. No SVG transform on anime.js. → D1
5. No "冻死" stretch — ambient layer alive every frame. → D6
6. Subtitle pacing checker = ~0 tight lines; cuts wait for the line. → D7
7. CJK nowrap everywhere. → D8
8. Encoded via `.bin/ffmpeg`; delivered as a **web player page** (index.html + cam.mp4) on CDN, not a raw path.
9. If audio promised, pacing was derived from TTS lengths, not guessed.
10. No `backdrop-filter`/`mix-blend-mode`/big `filter:blur` left in gen.py CSS before a full render (kills fps). → D14
11. Full render done **foreground in frame-range segments** (not detached) so the sandbox doesn't throttle it; don't downscale resolution to fight a phantom slowdown that's really throttle. → D9b/D14

---

## 7. The "PM-eye" pre-preview visual pass (DO THIS BEFORE the first preview — it's what saves the re-spin loop)

The Debug Playbook catches *bugs*; this catches the **细节** a product-minded reviewer挑出来 one by one.
On agent-arch v2.6 we burned **~12 re-spins** entirely on items below — every one was avoidable by
self-running this pass on the FIRST preview. Render each segment's entry + mid frame, then audit:

| # | Check | How to verify | The bug it prevents |
|---|---|---|---|
| V1 | **Alignment / centering** | A label under a card → measure the card center x (or PIL color centroid) and the label center; must match within ~10px. Symmetric groups → left-of-axis distance == right-of-axis distance. | "单一线程没和卡片居中" / "左右不对称差55px" |
| V2 | **Font consistency in a pair/group** | Two sibling labels (tabs, left/right) → same `font-size` AND same `font-weight`. Color can differ if semantic; size/weight must not. | "两个字体不统一一个灰一个橙" |
| V3 | **Readable font size** | Any small in-scene label that carries meaning (流向箭头标注/结论词) ≥ 22px, key结论词 ≥ 28px. Don't ship 15px in-frame labels. | "任务切片↓ / 干净结论 太小了" |
| V4 | **No premature reveal** | Segment FIRST frame: anime `opacity:[0,1]` entries must be invisible. Scan every entry id for inline `opacity` ≠ 0 (it beats ENTRY_HIDE). | "这个元素一开始就出现了，本该后面" → D2 + memory `feedback_explainer_entry_opacity_initial_hide` |
| V5 | **No meaningless motion** | For EVERY element that moves: state its semantic in one line. Can't? → delete (decorative dot/流光) or make static (meaningful node's entry pop). | "看不懂这个光点动态有啥用" / "人头别动" → D11 + memory `feedback_no_semantic_motion_delete` |
| V6 | **Hero element on at scene start (if narrative needs it)** | If a card anchors the opening contrast (e.g. "Claude 单线程" vs "一堆 Agent"), its entry `add` position should be `0`, not 1400ms — both sides present from frame 0. | "右侧卡片可以一开始就有" → memory `feedback_narrative_contrast_no_delayed_entry` |
| V7 | **Big cards aren't empty inside** | A 380×280 card with only an icon = 空荡. Fill icon + title + 1-2 line caption inside the card bounds. | "卡内空荡需要填充文案" → memory `feedback_large_card_fill_content` |
| V8 | **Subtitle pacing checker** | Per line `字数/5 + 0.5` vs on-screen dwell; zero tight lines. DUR_S follows line durations, not the reverse. | "读不完就被切" → D7 |
| V9 | **CJK nowrap** | Grep every CJK absolute-position layer for `white-space:nowrap` + adequate width. | 竖排豆腐块 → D8 |
| V10 | **Icons are readable & centered** | Every in-scene icon: (a) reads as the thing it names — concrete objects (shoe/heel/car…) use recolored emoji-vector, NOT hand-drawn paths; (b) glyph is centered in its container, not corner-pinned. | "这个图标看不懂/不像" → D13 ; corner-pinned icons → D12 |

**Workflow rule that actually cuts re-spins:** never ship the first preview straight off "it renders".
Run V1-V9 on abstracts yourself, fix everything you find, THEN send preview #1. Each item you catch
pre-preview = one fewer round-trip. The reviewer should be confirming taste/narrative, not finding
alignment & font bugs you could have measured.

**Also: batch the reviewer's changes.** When the reviewer DOES find items, collect ALL of them, fix in one
pass, re-preview once — don't re-spin per single item (full render ≈ 35-40 min). State this expectation
up front: "攒一起改完再渲".
finding
alignment & font bugs you could have measured.

**Also: batch the reviewer's changes.** When the reviewer DOES find items, collect ALL of them, fix in one
pass, re-preview once — don't re-spin per single item (full render ≈ 35-40 min). State this expectation
up front: "攒一起改完再渲".
