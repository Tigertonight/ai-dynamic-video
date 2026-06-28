#!/usr/bin/env node
// qa-contact-sheet.mjs — build a contact sheet (thumbnail grid) from a rendered MP4
// or a frames dir, so you can QA the whole film at a glance (one thumb every N seconds).
//
// Implements the SKILL.md rule "QA by pausing every 2 seconds" as an automated artifact.
//
// Usage:
//   node qa-contact-sheet.mjs --in out.mp4 --out qa/contact.png [--interval 2] [--cols 6]
//   node qa-contact-sheet.mjs --frames ./frames --fps 30 --out qa/contact.png [--interval 2]
//
// Uses ffmpeg (resolved like encode.sh). Emits a single PNG grid with timestamp labels.

import { execFileSync, execSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";

function arg(n, d) {
  const i = process.argv.indexOf(`--${n}`);
  if (i >= 0 && i + 1 < process.argv.length) return process.argv[i + 1];
  if (process.argv.includes(`--${n}`)) return true;
  return d;
}
function findFfmpeg() {
  const env = process.env.FFMPEG;
  if (env && existsSync(env)) return env;
  const home = `${process.env.HOME}/.openclaw/workspace/.bin/ffmpeg`;
  if (existsSync(home)) return home;
  try { execFileSync("ffmpeg", ["-version"], { stdio: "ignore" }); return "ffmpeg"; } catch {}
  try { return execSync("ls -d /tmp/ffmpeg-*-static/ffmpeg 2>/dev/null | head -1").toString().trim() || null; } catch { return null; }
}
// detect a usable font file for drawtext labels (optional)
function findFont() {
  const cands = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    "/System/Library/Fonts/Helvetica.ttc",
  ];
  for (const f of cands) if (existsSync(f)) return f;
  try { const f = execSync("fc-list : file 2>/dev/null | head -1 | sed 's/: *$//'").toString().trim().replace(/:$/,""); if (f && existsSync(f.split(":")[0])) return f.split(":")[0]; } catch {}
  return null;
}

const IN = arg("in");
const FRAMES = arg("frames");
const OUT = resolve(arg("out", "qa/contact.png"));
const INTERVAL = parseFloat(arg("interval", "2"));   // seconds between thumbs
const COLS = parseInt(arg("cols", "6"), 10);
const FPS = parseInt(arg("fps", "30"), 10);
const THUMB_W = parseInt(arg("thumbw", "320"), 10);

const FF = findFfmpeg();
if (!FF) { console.error("ERROR: ffmpeg not found (set $FFMPEG or run scripts/setup-ffmpeg.sh)"); process.exit(1); }
mkdirSync(dirname(OUT), { recursive: true });

let inputArgs, selectExpr, estThumbs;
if (IN) {
  // every INTERVAL seconds: select frames where mod(t, interval) ~ 0
  inputArgs = ["-i", resolve(IN)];
  selectExpr = `select='isnan(prev_selected_t)+gte(t-prev_selected_t\\,${INTERVAL})'`;
  // estimate thumb count from duration via ffprobe-less heuristic: probe duration
  let dur = 0;
  try {
    const out = execSync(`"${FF}" -i "${resolve(IN)}" 2>&1 | grep Duration | head -1`).toString();
    const m = out.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
    if (m) dur = (+m[1]) * 3600 + (+m[2]) * 60 + parseFloat(m[3]);
  } catch {}
  estThumbs = Math.max(1, Math.ceil(dur / INTERVAL));
} else if (FRAMES) {
  const step = Math.max(1, Math.round(INTERVAL * FPS));
  inputArgs = ["-framerate", String(FPS), "-pattern_type", "glob", "-i", `${resolve(FRAMES)}/*.png`];
  selectExpr = `select='not(mod(n,${step}))'`;
  const n = readdirSync(resolve(FRAMES)).filter(f => f.endsWith(".png")).length;
  estThumbs = Math.max(1, Math.ceil(n / step));
} else {
  console.error("ERROR: --in <mp4> or --frames <dir> required"); process.exit(2);
}

const rows = Math.max(1, Math.ceil(estThumbs / COLS));
const font = findFont();
const label = font
  ? `,drawtext=fontfile='${font}':text='%{pts\\:hms}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.5:boxborderw=4`
  : ""; // no font available -> skip timestamps gracefully

const vf =
  `${selectExpr},scale=${THUMB_W}:-1${label},` +
  `tile=${COLS}x${rows}:margin=8:padding=6:color=0x111111`;

console.log(`[qa] contact sheet | interval=${INTERVAL}s grid=${COLS}x${rows} thumbs≈${estThumbs}${font ? "" : " (no font: timestamps skipped)"} -> ${OUT}`);
try {
  execFileSync(FF, ["-y", ...inputArgs, "-vf", vf, "-frames:v", "1", "-fps_mode", "vfr", OUT], { stdio: ["ignore", "pipe", "pipe"] });
  console.log(`[qa] done -> ${OUT}`);
} catch (e) {
  // retry without -fps_mode for older ffmpeg, and without label if drawtext was the issue
  try {
    execFileSync(FF, ["-y", ...inputArgs, "-vf", `${selectExpr},scale=${THUMB_W}:-1,tile=${COLS}x${rows}:margin=8:padding=6:color=0x111111`, "-frames:v", "1", "-vsync", "0", OUT], { stdio: ["ignore", "pipe", "pipe"] });
    console.log(`[qa] done (fallback, no labels) -> ${OUT}`);
  } catch (e2) {
    console.error("[qa] ffmpeg failed:", (e2.stderr ? e2.stderr.toString().split("\n").slice(-6).join("\n") : e2.message));
    process.exit(1);
  }
}
