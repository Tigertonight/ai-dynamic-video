# AI Dynamic Video Skill Evolution Log

## 2026-06-24 — Explainer / vector-film playbook + 10-entry debug log

### Context

Built `cam-explainer` (相机成像原理科普片) end-to-end through many user-feedback cycles: 6→16
segments, 120s→34s→116s re-pacing, narrative-spine rewrite, and a string of seek-mode SVG render
bugs. The skill had product-promo field-lessons but **no playbook for SVG vector explainer films**,
whose rules invert several promo defaults (fixed camera, entity-only motion, cross-fades) and which
hit a distinct family of frame-driven SVG bugs. Goal of this iteration: make a single-pass explainer
come out clean by encoding both the method and the exact corrections.

### Added — reference

- `references/explainer-vector-film-and-debug.md` (P0) — explainer-vs-promo contrast, proven
  production chain, narrative spine (hook→reveal→callback) as the 6.5→8 lever, scene-key generator
  architecture (`ORDER`/`DUR_S`/`START`/`inSeg` — reorder/re-pace safely, never hand-edit built
  `film.html`), PIL spot-check QA without watching video, incremental `--start/--end` re-render, and a
  **Debug Playbook** of 10 one-shot-avoidable bugs:
  - D1 SVG transform (scale/translate/rotate) must be GSAP, never anime.js (jitters/no-op under seek)
  - D2 draw-on lines flash fully-visible on load unless hidden in **HTML** (`stroke-dasharray="0 N"`
    for `<path>`, `visibility:hidden`+GSAP-set for `<line>`), not only by JS
  - D3 anime motion-path particle stranded in a corner → drive in `ambient()` + force opacity 0 at seg end
  - D4 one-shot keyframe (flash/定格) via anime timeline position fails under seek → drive in `ambient()`
  - D5 anime.js silently ignores a GSAP CustomEase object → use anime string eases
  - D6 "冻死/static" stretches → `ambient(sec)` trig micro-motion every frame after all seeks
  - D7 subtitle pacing: give each line a display duration first, let segment length follow (don't cram)
  - D8 CJK text vertical-stack → `white-space:nowrap` + width on every CJK layer
  - D9 a killed **poll** session ≠ killed detached **render** PID
  - D10 ffmpeg at `~/.openclaw/workspace/.bin/ffmpeg`; use `ffmpeg -i` not ffprobe

### Updated — SKILL.md

- New top-of-file "Explainer / Vector Film" P0 block (parallel to "Field Lessons"), summarizing
  fixed-camera/narrative-spine/generator rules + the top debug entries (D1/D2/D3/D6/D7).
- New P0 entry in Reference Routing pointing to the explainer playbook with the full D1–D10 index.

### Companion memory (cross-project, not skill-scoped)

- `memory/feedback_svg_transform_must_gsap.md` (D1), `memory/feedback_drawsvg_initial_hidden_in_html.md`
  (D2), `memory/feedback_explainer_pacing_driven_by_tts.md` (D7+audio),
  `memory/feedback_explainer_video_audio_critical.md`, `memory/project_camera_explainer.md` (full history
  + all CDN versions).

---

## 2026-06-13 — P0–P2 "silky/dynamic" capability build

### Context

The skill had strong narrative/storyboard/grammar discipline but lacked the layers that
actually produce the silky, dynamic feel of Cursor/Linear/Vercel/Codex/Gemini launch films:
motion physics, seamless transitions, sound design, and a real (not hand-waved) render+QA
pipeline. A gap analysis identified five missing capabilities (P0×2, P1×2, P2×1). All built
and sandbox-verified end-to-end.

### Added — references (the "how it moves" knowledge layer)

- `references/motion-physics-and-timing.md` (P0) — easing token system, spring presets,
  duration scale, stagger choreography, velocity continuity (no hard-stops/teleports),
  12 animation principles → code, camera rig, beat/rhythm grid, per-shot checklist, anti-patterns.
- `references/seamless-transition-techniques.md` (P1) — FLIP/shared-element, SVG morph (Flubber/
  MorphSVG), clip-path/mask reveals, matched-motion cuts, camera-driven transitions, View
  Transitions API (Chrome render target), recipe table, QA.
- `references/audio-sound-design-and-sync.md` (P1) — two audio modes, sound-cue manifest,
  SFX vocabulary, pre-trigger trick, beat-sync, narration-as-truth, real TTS paths here
  (OpenClaw `tts` tool / MiniMax provider — NOT a fake `mmx` CLI), ffmpeg mixing, QA.

### Added — scripts (the executable render+QA pipeline)

- `scripts/bezier.js` — shared cubic-bezier solver + EASE/interp (preview == render == export).
- `scripts/render-frames.mjs` — deterministic per-frame renderer. Drives `window.__setTime`,
  Playwright OR system-Chrome-via-CDP fallback (resolves ws/playwright/pngjs from cwd).
- `scripts/encode.sh` — frames(+audio) → H.264 MP4 (CRF17, faststart, even dims); GIF=1 loop.
- `scripts/setup-ffmpeg.sh` — multi-source proxy-aware static ffmpeg installer.
- `scripts/qa-contact-sheet.mjs` (P2) — automated "pause every 2s" thumbnail grid (font-optional).
- `scripts/qa-motion-smoothness.mjs` (P2) — per-frame pixel-diff; flags JUMP/FREEZE/STUTTER, grades A–D.
- `scripts/README.md` — usage + composition contract + quality gate.

### Added — templates

- `templates/render-html-starter/index.html` — frame-driven HTML skeleton with the easing
  token system wired in (`__setTime`/`__duration`/`__ready` contract + preview loop).
- `templates/remotion-starter/` — Root.tsx / motion.ts / storyboard.ts (same tokens as bezier.js).

### Verification (real, end-to-end)

Built a test composition (EASE.out/back + stagger + arc + micro-drift), then ran the full chain:
render-frames → 181 frames; encode → MP4 + GIF; qa-contact-sheet → 3×3 grid; qa-motion-smoothness
→ **grade A (silky), 0 JUMP/FREEZE/STUTTER**. ffmpeg obtained via @ffmpeg-installer/linux-x64
(npm internal registry) after johnvansickle static build came down corrupt/too slow — installed
to `~/.openclaw/workspace/.bin/ffmpeg`. System Chrome 148 drives rendering over CDP (no Playwright needed).

### Updated main skill

`SKILL.md` now has a "Silky / Dynamic Motion" section (routes to the 4 layers), a "Render Pipeline"
section (executable commands), the 3 new references in Reference Routing, and QA artifacts
(`qa/contact.png`, `qa/motion.json`, `audio/cues.ts`) in Output Expectations.

### Lessons folded in

- "Looks-fluid" is mostly easing + stagger + velocity continuity, not more effects (motion-physics §0).
- A render pipeline that isn't actually run is worth nothing — verified the chain on real frames.
- ESM `import()` ignores NODE_PATH → resolve optional deps from cwd via createRequire (render-frames/QA).
- Don't promise a TTS CLI that isn't installed; document the real available path.

## 2026-06-12

### Context

The Diga Agent promo project exposed several weaknesses:

- Starting from animated demo pages without enough script/storyboard discipline led to weak product meaning.
- Full screenshots were useful as proof but not enough as the main visual engine.
- Motion was added before static frames and anchor scenes were validated.
- Audio and final delivery checks were initially treated as late additions.
- The user also pointed to `web-video-presentation`, which has stronger workflow gates for script, outline, chapter implementation, audio, and recording.

### Adopted From `web-video-presentation`

- Separate script and outline/storyboard.
- Keep outline focused on rhythm and information density, not animation implementation.
- Add checkpoint thinking: script, storyboard, theme/visual route, real assets, development mode.
- Treat the first complete scene as an anchor before scaling.
- Reveal list/multi-feature content one item per beat.
- Treat narration/audio cue manifests as timing truth sources when sound matters.
- Require self-check gates before reporting completion.
- Add final delivery audit as a normal output for end-to-end video projects.

### Adopted From Promo Skill / Toolkit Research

- Remotion is the strongest high-star open-source backend for maintainable product promo videos.
- HTML/GSAP/Playwright remains useful for fast prototypes.
- HyperFrames remains useful for web-coded video with its own tooling.
- AI video generation should be used for b-roll/atmosphere, not as the backbone for UI proof.

### New / Updated References

- `references/web-video-presentation-integration.md`
- `references/remotion-product-promo-backend.md`

### Updated Main Skill

`SKILL.md` now requires:

- product evidence before script
- promo outline/storyboard before element blueprint
- static frames before motion
- audio/narration plan before final output when sound is relevant
- QA and delivery audit before final handoff

### Practical Result

Future product promo tasks should move through:

```text
product evidence
-> script-reference.md
-> storyboard.md / outline.md
-> checkpoint
-> product UI foundation
-> element blueprint
-> anchor scene / static frames
-> motion assembly
-> audio-design.md / narration.md
-> render
-> QA contact sheet
-> DELIVERY-AUDIT.md
```


---

## 2026-06-25 — agent-arch v2.6 复盘：新增 D11 + §7 PM-eye 预检矩阵（核心：少调版）

**触发**：迪迦做 multi-agent 三架构科普片，预览阶段来回调了 ~12 版，几乎全是"产品经理眼睛挑出来的视觉细节"——S0 标签对齐、两标签字体不统一、S6 标注字号太小、元素早现、人头节点该静止、卡内空荡、字幕节奏。用户原话："下次不要让我再调那么多版啦"。

**根因**：Debug Playbook(D1-D10) 是"出 bug 才查"，§6 自检偏技术正确性；**没有一份"出预览前用产品经理视角逐段扫视觉细节"的预检清单**，导致这些本可一次做对的点全靠用户预览时人肉挑。

**升级**：
- **新增 D11**：用户说"调成静止"时的排查路径（①入场 add scale/stagger 是头号嫌疑 ②ambient ③逐帧 inSeg）+ 选择器陷阱（旧 `.xxx circle` 选择器迁 glass div 后仍对容器生效）+ 有语义删动效/无语义删元素 + **STRIP 横条目视法**（渲连续帧裁同区拼横条一眼看动轨）。
- **新增 §7 PM-eye pre-preview visual pass（V1-V9）**：对齐居中/字体一致/可读字号/无早现/无无义动效/主元素开场在场/大卡填充/字幕节奏/CJK nowrap，每项给"怎么验证 + 防住哪个原话 bug + 关联 memory"。要求出预览 #1 前自己跑一遍。
- 头部加 ⚡ 强提示 + SKILL.md P0 路由同步（D10→D11，补 §7）。

**预期**：下次 explainer 第一版预览前自跑 V1-V9，把对齐/字号/早现/静止类问题在自检阶段清掉，用户预览只确认 taste/叙事，不再当 QA。配套 memory：`feedback_static_request_check_entry_anim_and_strip_debug.md`。

---

## 2026-06-26 — 显式拆分为两种片型模板（Type A 科普 / Type B 产品发布 / Type C 混合）

**触发**：迪迦做完 multi-agent 科普片后提出"科普类视频和产品发布还是有不同，希望在 skill 里分成两种视频模板类型"。

**根因**：两类片此前都在 skill 里（Field Lessons=产品片 P0，Explainer=科普片 P0，各有 reference），但**没有一个'先选片型再走对应清单'的硬入口**——routing 是一长串平铺，AI 进来要自己从十几条里挑，容易把科普片的固定机位/静态卡淡入套到产品片，或反之。

**升级**：
- **SKILL.md 新增 Step 0「Pick the FILM TYPE first」**（置于 Core Workflow 之前，成为新第一入口）：一张对比表区分 Type A 科普/解说/原理 vs Type B 产品发布/介绍，逐行对比 When/Subject/Camera/Narrative/Motion soul/Transitions/Visual base/Generator/Read FIRST/Then route/Length/Memory keys；外加 Type C 混合片规则（每段按原生型建，共用一套字体+配色+音频脊）。
- **description（frontmatter）重写**：明确 skill 产出两种片型，列出各自关键词，末句 "Pick the film type first (see Step 0)"。
- **Reference Routing 重组**：顶部加分型导航句；reference 按 Type B P0 / Type A P0 / Shared / Type B supporting 分组打标，不再平铺。

**核心差异速记**：
- Type A：固定机位 + SVG 矢量图 + 叙事脊(hook→reveal→callback) + 字幕四步 + 核心机制段演成可见过程 + gen.py 单生成器 + Debug Playbook D1-D11 + §7 PM-eye。
- Type B：电影级虚拟相机 + 真实产品 UI/token/字体 + 工作流叙事 + 共享元素/FLIP 转场 + 人类光标 + HyperFrames。

**预期**：下次接视频需求第一步先判片型，直接走对应模板与 reference 集，避免两套审美串味。配套 memory：`feedback_promo_material_dichotomy`（接需求先问片型再要物料）。

---

## 2026-06-28 — ontology-ecommerce-explainer 复盘：可复用 helper 工具箱 + 图标可读性 D12/D13 + V10

**触发**：迪迦做"电商 AI 导购为什么需要本体建模+知识图谱"回形针风科普片（101s/12 段），交付过程沉淀了几个跨项目可复用的工程模式和两类新的可读性 bug：①全片章节标题集体不可见（`.title{opacity:0}` + 匿名 `mk(d,'title',…)` 无 GSAP 动画）；②全片内联图标被钉到容器左上角（全局 `svg{position:absolute}` 误伤）；③手画高跟鞋 SVG 反复"看不懂/不像"，来回改路径浪费轮次。

**根因**：这些都是 explainer 反复会踩但 reference 里没有"现成解法 + 现成代码"的点——每次都要重新发明 secTitle、重新踩 svg 全局规则、重新手画图标失败。Debug Playbook 缺图标两条，§7 PM-eye 缺"图标可读且居中"一行，§3 缺"可复用 helper 工具箱"。

**升级**：
- **新增 §3b 可复用 helper 工具箱**：`secTitle()`（标题必动入场，根治 opacity:0 集体隐身）、`#bg 氛围层 + 呼吸相机`（anti-PPT 三件套：模糊色团漂浮 + 极淡网格 + 场景根 settle-zoom）、`flowDot()`（连线流动光点，paused timeline 配 repeat:-1 yoyo 自动 modulo）、`heelIcon()`（具象图标走 emoji 矢量）。全部给可直接粘贴的代码。
- **新增 D12**：全局 `svg{}` 规则把内联图标拖出 flow 钉到左上角 → 连线层 svg 必须 class 化（`svg.wire`）。
- **新增 D13**：手画具象物体 SVG（鞋/车/特定商品）几乎不可读 → 拉 Twemoji/OpenMoji 矢量 recolor 成单色，包成 helper；手画只留抽象 glyph（check/arrow/brain/knot）。给 curl + recolor 代码。
- **§7 PM-eye 新增 V10**："图标可读且居中"——具象物体用 emoji 矢量非手画 + glyph 居中非角落，关联 D12/D13。

**核心差异速记**：
- 标题不可见 → secTitle 一次性创建+动画，杜绝"忘记加 tween"。
- PPT 感 → #bg 氛围层 + 呼吸相机（相机动场景根、GSAP 动子元素，互不打架）。
- 节点图死板 → flowDot 沿连线流光点（存边端点坐标喂给它）。
- 图标不像 → 具象走 emoji 矢量 recolor，抽象才手画；全局别裸 `svg{}`。

**预期**：下次 explainer 直接从 §3b 粘四个 helper 开工；出预览前 V10 自检图标；遇图标角落/不像直接查 D12/D13 不再现场发明。配套 memory：`feedback_global_svg_rule_breaks_icons_and_anti_ppt_kit`、`feedback_concrete_object_icon_use_emoji_vector`、`project_ontology_ecommerce_explainer`。

---

## 2026-06-28 — tob-ai-dirty-work 复盘：渲染 throttle 真相 + CSS 性能杀手 + emoji→SVG 工程化 + 绝对定位铁律

**触发**：迪迦做《ToB AI 公司干的活，为什么越来越脏？》科普片（232.8s / 22 段 / 1920×1080@30fps / 6984 帧），最终全 1080p 交付（out.mp4 4'31"）。过程踩了一个差点把整场会话耗光的大坑，外加几个跨项目可复用的工程/性能教训。

**根因**：reference 里 D9 只讲了"poll 被杀≠渲染死"，但没讲**后台 detach 进程在 session idle 时被 sandbox 严重 throttle**——spot 测速 2.16fps 是假象（测速 exec 让 session 活跃那几秒不被限速），实际持续只有 0.2-0.4fps，差点误判成"1080p 太重"去降到 720p。性能侧 reference 完全没提 `backdrop-filter`/`mix-blend-mode` 是逐帧合成杀手。emoji→SVG 在 field-lessons §6 只说"用 inline SVG"，没给 22 段规模下的可复用工程方案。s4 的 `translate(-50%,-50%)`+负偏移子元素定位 bug 也没归档。

**升级**：
- **新增 D9b（⚠️ 核心）**：detach 渲染被 idle throttle 拖到龟速。解法=**前台 exec 分帧段渲染**（`--start/--end` 续写同一 out 目录，每段长 timeout 保持 session 活跃）。永远别信 5-60s 的后台 fps benchmark。这是本片全 1080p 能落地的关键。
- **新增 D14**：渲染 fps 暴跌先查 CSS 别急着降分辨率。`backdrop-filter:blur()`（最毒）、全屏 `mix-blend-mode`、大 `filter:blur` 逐帧重合成。换成 solid translucent bg + grain 用低 opacity 普通层 → tob-ai 同分辨率 0.45→2.16fps。给前后 CSS 对照。
- **新增 D15**：`translate(-50%,-50%)` + 负偏移子元素 → 元素裁切/不可见。图表节点一律 px 绝对定位 + 显式 width/height，子元素 inset:0。给 s4 前后 HTML 对照。
- **§6 Self-check 新增 #10/#11**：渲染前 grep 清掉昂贵 CSS；全片前台分段渲染防 throttle。
- **field-lessons §6 升级**：emoji→SVG 工程化（icons.py 的 `P`/`EMAP`/`emoji_to_svg` + gen.py 组装期全字段 sweep + grep 验残留），把"手 chase emoji"变成 build-step。
- **field-lessons §9 升级 + 新增 §9b**：后台渲染 throttle 警告 + CSS 性能 checklist。

**核心差异速记**：
- 渲染慢到离谱 → 先怀疑 throttle（前台分段渲）和昂贵 CSS（grep backdrop-filter），别先降分辨率。
- benchmark fps 骗人 → 后台测速永远偏高，以前台多分钟实测为准。
- 22 段 emoji 豆腐块 → icons.py 建库 + gen.py 组装期全局替换，不手 chase。
- 图表元素裁切 → px 绝对定位，禁 translate(-50%,-50%)+负偏移叠 opacity。

**预期**：下次长片直接前台分段渲、开工前清 backdrop-filter/mix-blend-mode、emoji 一律走 icons.py build-step。配套 memory：见 project 记录。

---

## 2026-06-28 — Vercel A/B 双风格 demo 复盘：70分陷阱（动效达标但内容空）+ theme.py 换皮范式

**触发**：迪迦让用 ai-dynamic-video 复刻 Vercel 风格科技发布片（8 段 52s，纯 SVG/CSS/GSAP，沙箱满血路线），随后做 A/B 双风格（黑科技 Vercel ↔ 飞书亮色 Lark）。迪迦评分 **70 分**，原话："动效整体都OK的 但是内容不够吸引人 缺少故事动线 时长也比较短 也缺少一些核心产品界面的内容"。

**根因**：reference 里 `product-launch-motion-grammar.md` 早就给了完整镜头语法（proof chain / earn scale / end quiet），`field-lessons §10` 也写了"bias long ~90s"——但我**只套了镜头形式，没写故事 spine、没上真实产品 UI、还违反自己的时长默认做成 52s**。结果是"正确的镜头，没有灵魂"。这是产品宣发片最高频的失败模式，且**全在 pre-production 内容层，零在动效层**。

**升级**：
- **field-lessons 新增 §11（产品宣发 70分陷阱）**：四症结对照表（缺故事线/不吸引/缺真UI/时长短 → 根因 → fix）+ **story-spine recipe**（主角→想做→摩擦→发现产品→逐步可见解决[上真UI]→payoff[规模墙]→品牌收尾）+ **真UI优先 checklist**（开工前列 3-5 个真实产品界面，≥60% 场景时间要有可辨识 UI）+ "换皮廉价、故事才是活"的优先级提醒。
- **核心认知**：换皮（dark↔light、Vercel↔飞书）已验证只是 `theme.py` 一层 token 替换 = 视觉是好做的 70%；**故事 + 真UI + 时长是拉分的 30%**，pre-production 预算该砸这里，不是第五种炫光配色。

**可复用资产**：`projects/vercel-launch-demo/theme.py` —— 双主题构建器范式：同一 build.js（叙事+动效）注入两套 CSS/token 出 `film_dark.html`/`film_light.html`，`window.__LIGHT__` flag 驱动 build.js 内主题分支（弧线色/球体描边/卡片缩略图 等暗亮差异）。加新风格只写一套 token，叙事动效零改动。亮色风防坑：不是黑底改白底，要冷灰白 #F2F3F5 + 大留白 + 柔和投影卡 + 飞书蓝克制点缀 + 去暗角去 glow（白底+发光描边=脏雾）。

**核心差异速记**：
- 动效 OK 后被打回 → 100% 查内容层（故事/真UI/时长），别再调动效。
- 接"宣发/发布片" → 先写一句话故事 spine，再套镜头语法。
- launch 片默认 90-150s，52s 装不下完整弧线。
- 抽象视觉（终端/地球/数字）是配角，真实产品界面是主角（≥60% 时间）。

**预期**：下次产品宣发片开工前先交故事 spine + 真UI 清单 + 时长预算给用户确认，再码场景。配套 memory：`feedback_product_promo_70pt_trap_story_realui_duration`。
