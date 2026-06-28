# Typography And Layout System For Product Promo Videos

Use this reference whenever a product promo video has Chinese/English mixed typography, UI labels, data counters, subtitles, or dense product surfaces.

## Core Rule

Typography is a motion-design system, not decoration. Every scene must define:

- one headline voice,
- one interface voice,
- one data/label voice,
- and fixed size / line-height / max-width limits.

Do not improvise font sizes per element.

## Chinese / English Mixed Text

For Chinese-heavy videos:

- Use a CJK-safe sans font stack for Chinese headlines: `PingFang SC`, `Hiragino Sans GB`, `Microsoft YaHei`, system sans.
- Use English display or serif fonts only for short Latin brand lockups or intentional English hero words.
- Do not apply an English serif display font to Chinese headlines. It creates fallback jumps, uneven rhythm, and unstable line boxes.
- Use `letter-spacing: 0` for Chinese. Do not use negative tracking on CJK.
- Keep Chinese title line-height between `1.08` and `1.18`; avoid `0.9-1.0` unless it is a two-character poster lockup.

## Size Scale For 1920x1080

Use a small set of reusable sizes:

| Role | Size | Line Height | Max Width |
| --- | ---: | ---: | ---: |
| Brand lockup English | 84-112px | 1.0 | 900px |
| Chinese hero title | 64-86px | 1.10-1.16 | 560-760px |
| Scene title | 52-68px | 1.10-1.18 | 520-720px |
| Card title | 24-36px | 1.12-1.22 | card width |
| Body / explanation | 24-30px | 1.32-1.45 | 480-620px |
| UI label | 15-18px | 1.1 | no wrap if possible |
| Data number | 48-72px | 0.95-1.0 | tabular |

If a title exceeds three Chinese lines, rewrite the copy before shrinking the font.

## Layout Rules

- Every large text block needs an explicit `max-width`.
- Avoid centered floating text except for pure brand cards.
- Use grid zones: copy zone, product object zone, proof zone.
- Keep at least 48px between headline and product surface.
- Use cards as product evidence, not as nested text containers.
- Do not allow Chinese text to wrap after every 2-3 characters; either widen the container or shorten the sentence.

## CSS Contract

Define project-level variables:

```css
:root {
  --font-cjk: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
  --font-latin: "Aptos", "Helvetica Neue", Arial, sans-serif;
  --font-mono: "IBM Plex Mono", "SFMono-Regular", Menlo, Consolas, monospace;
  --title-line: 1.12;
  --body-line: 1.38;
}
```

Then use role classes:

```css
.brand-title { font-family: var(--font-latin); }
.cjk-title { font-family: var(--font-cjk); line-height: var(--title-line); letter-spacing: 0; }
.body-copy { font-family: var(--font-cjk); line-height: var(--body-line); }
.ui-label { font-family: var(--font-mono); font-variant-numeric: tabular-nums; }
```

## QA Checklist

Pause every 2 seconds and check:

- Does every Chinese title have natural line breaks?
- Is any line too tight vertically?
- Does English font fallback change Chinese rhythm?
- Are labels readable after video compression?
- Is the largest text really the first thing the viewer should read?
- Does the text compete with the product object?

If typography feels chaotic, fix the type scale and max-widths before adding animation.

