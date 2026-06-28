#!/usr/bin/env node
// qa-motion-smoothness.mjs — detect jank in a rendered frame sequence.
//
// Computes the per-frame visual change (mean absolute pixel difference between
// consecutive frames) and flags:
//   - JUMP   : a sudden spike in change (teleport / hard cut / glitch frame)
//   - FREEZE : near-zero change where motion was expected (dropped/duplicate frame)
//   - STUTTER: irregular change rhythm (uneven velocity = not silky)
//
// "Silky" motion shows a SMOOTH change curve (gentle ramps via ease-in/out), not spikes.
//
// Usage:
//   node qa-motion-smoothness.mjs --frames ./frames [--json qa/motion.json] [--jump 3.0] [--sample 4]
//
// Pure Node + PNG decode via 'pngjs' if available; otherwise falls back to ffmpeg
// signalstats (scene change detection). No heavy deps required for the ffmpeg path.

import { readdirSync, existsSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { execFileSync, execSync } from "node:child_process";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

// resolve a dep from cwd's node_modules first (ESM import() ignores NODE_PATH)
async function loadDep(name) {
  for (const base of [resolve(process.cwd(), "noop.js"), import.meta.url]) {
    try {
      const req = createRequire(base);
      const p = req.resolve(name);
      const m = await import(pathToFileURL(p).href);
      return m.default ?? m;
    } catch {}
  }
  try { const m = await import(name); return m.default ?? m; } catch {}
  return null;
}

function arg(n, d) {
  const i = process.argv.indexOf(`--${n}`);
  if (i >= 0 && i + 1 < process.argv.length) return process.argv[i + 1];
  if (process.argv.includes(`--${n}`)) return true;
  return d;
}
const FRAMES = arg("frames");
const JSON_OUT = arg("json");
const JUMP_K = parseFloat(arg("jump", "3.0"));   // spike = > mean + JUMP_K*std
const SAMPLE = parseInt(arg("sample", "4"), 10); // downsample stride for speed
if (!FRAMES) { console.error("ERROR: --frames <dir> required"); process.exit(2); }

const files = readdirSync(resolve(FRAMES)).filter(f => f.endsWith(".png")).sort();
if (files.length < 3) { console.error("ERROR: need >=3 frames"); process.exit(1); }

// Try pngjs for exact pixel diff; else use ffmpeg fallback.
let PNG = null;
{ const m = await loadDep("pngjs"); PNG = m?.PNG ?? m?.default?.PNG ?? null; }

function meanAbsDiff(aBuf, bBuf) {
  const a = PNG.sync.read(aBuf), b = PNG.sync.read(bBuf);
  const n = Math.min(a.data.length, b.data.length);
  let sum = 0, cnt = 0;
  const stride = 4 * SAMPLE;
  for (let i = 0; i < n; i += stride) {
    sum += Math.abs(a.data[i] - b.data[i])
         + Math.abs(a.data[i + 1] - b.data[i + 1])
         + Math.abs(a.data[i + 2] - b.data[i + 2]);
    cnt += 3;
  }
  return sum / cnt; // 0..255
}

let diffs = [];

if (PNG) {
  console.log(`[qa] pixel-diff smoothness over ${files.length} frames (sample 1/${SAMPLE})...`);
  let prev = readFileSync(join(resolve(FRAMES), files[0]));
  for (let i = 1; i < files.length; i++) {
    const cur = readFileSync(join(resolve(FRAMES), files[i]));
    diffs.push(meanAbsDiff(prev, cur));
    prev = cur;
    if (i % 60 === 0) process.stdout.write(`\r[qa] ${i}/${files.length}   `);
  }
  process.stdout.write("\n");
} else {
  // ffmpeg fallback: use scene-change score per frame (0..1), scaled to 0..255-ish
  console.log("[qa] pngjs not available -> ffmpeg scene-score fallback. (pnpm add pngjs for exact diff)");
  let FF = process.env.FFMPEG || "ffmpeg";
  try { execFileSync(FF, ["-version"], { stdio: "ignore" }); }
  catch {
    try {
      const found = [`${process.env.HOME}/.openclaw/workspace/.bin/ffmpeg`]
        .find(p => existsSync(p)) ||
        execSync("ls -d /tmp/ffmpeg-*-static/ffmpeg 2>/dev/null | head -1").toString().trim();
      if (found) FF = found;
    } catch {}
  }
  const digits = files[0].match(/\d+/)[0].length;
  const pattern = `${resolve(FRAMES)}/${files[0].replace(/\d+/, "%0" + digits + "d")}`;
  const startNum = parseInt(files[0].match(/\d+/)[0], 10);
  let out = "";
  try {
    const r = execFileSync(FF, ["-start_number", String(startNum), "-i", pattern,
      "-vf", "select='gte(scene,0)',metadata=print", "-an", "-f", "null", "-"],
      { stdio: ["ignore", "ignore", "pipe"], maxBuffer: 64 * 1024 * 1024 });
    out = r ? r.toString() : "";
  } catch (e) {
    out = (e.stderr ? e.stderr.toString() : "") + (e.stdout ? e.stdout.toString() : "");
  }
  diffs = [...out.matchAll(/scene_score=([0-9.]+)/g)].map(m => parseFloat(m[1]) * 255);
  if (!diffs.length) {
    console.error("[qa] ffmpeg fallback produced no data. Install pngjs for the exact pixel-diff path:\n" +
      "      pnpm add pngjs   (run in your project dir, then re-run)");
    process.exit(1);
  }
}

// stats
const mean = diffs.reduce((s, d) => s + d, 0) / diffs.length;
const std = Math.sqrt(diffs.reduce((s, d) => s + (d - mean) ** 2, 0) / diffs.length);
const jumpThresh = mean + JUMP_K * std;

const issues = [];
for (let i = 0; i < diffs.length; i++) {
  const frameIdx = i + 1;
  if (diffs[i] > jumpThresh && diffs[i] > 8) {
    issues.push({ frame: frameIdx, type: "JUMP", value: +diffs[i].toFixed(2), note: "sudden spike — teleport/hard-cut/glitch?" });
  }
  // freeze: near-zero change surrounded by motion
  if (diffs[i] < 0.4 && mean > 2) {
    issues.push({ frame: frameIdx, type: "FREEZE", value: +diffs[i].toFixed(2), note: "near-zero change — dropped/duplicate frame?" });
  }
}
// stutter: local variance of the change curve (rough)
let stutter = 0;
for (let i = 1; i < diffs.length - 1; i++) {
  const accel = Math.abs((diffs[i + 1] - diffs[i]) - (diffs[i] - diffs[i - 1]));
  if (accel > 2 * std && std > 0.5) stutter++;
}

const report = {
  frames: files.length,
  meanChange: +mean.toFixed(3),
  stdChange: +std.toFixed(3),
  jumpThreshold: +jumpThresh.toFixed(3),
  jumps: issues.filter(x => x.type === "JUMP").length,
  freezes: issues.filter(x => x.type === "FREEZE").length,
  stutterFrames: stutter,
  smoothnessGrade:
    issues.length === 0 && stutter < files.length * 0.05 ? "A (silky)" :
    issues.length <= 3 && stutter < files.length * 0.12 ? "B (mostly smooth)" :
    issues.length <= 8 ? "C (noticeable jank)" : "D (janky — fix easing/teleports)",
  issues: issues.slice(0, 50),
};

console.log("\n=== Motion Smoothness Report ===");
console.log(`frames: ${report.frames}  meanΔ: ${report.meanChange}  stdΔ: ${report.stdChange}`);
console.log(`JUMPS: ${report.jumps}  FREEZES: ${report.freezes}  STUTTER frames: ${report.stutterFrames}`);
console.log(`GRADE: ${report.smoothnessGrade}`);
if (report.issues.length) {
  console.log("\ntop issues (frame: type — note):");
  for (const x of report.issues.slice(0, 15)) console.log(`  ${x.frame}: ${x.type} (${x.value}) — ${x.note}`);
}
console.log("\nhint: JUMP -> check for position/scale teleports or missing transition; " +
  "FREEZE -> dropped frame or stalled animation; high STUTTER -> replace linear easing with EASE.out/inOut.");

if (JSON_OUT) {
  mkdirSync(dirname(resolve(JSON_OUT)), { recursive: true });
  writeFileSync(resolve(JSON_OUT), JSON.stringify(report, null, 2));
  console.log(`\n[qa] report -> ${JSON_OUT}`);
}
