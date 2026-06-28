#!/usr/bin/env node
// render-frames.mjs — deterministic frame-by-frame renderer for HTML/GSAP compositions.
//
// Drives a composition's global `__setTime(frame, fps)` (or `__seek(seconds)`) hook and
// screenshots every frame with headless Chrome. Deterministic: each frame is rendered at an
// exact time, so the output is reproducible (no real-time capture jitter / dropped frames).
//
// The composition HTML MUST expose ONE of these on window:
//   window.__setTime(frame, fps)   // preferred: set animation to an exact frame
//   window.__seek(seconds)         // alternative: set to an exact time
//   window.__ready (Promise|bool)  // optional: resolved/true when assets are loaded
//   window.__duration (seconds)    // optional: total duration (else pass --duration)
//
// Usage:
//   node render-frames.mjs --html ./index.html --out ./frames --fps 30 --duration 20 \
//        --width 1920 --height 1080 [--scale 2] [--start 0] [--end <frame>]
//
// Requires Playwright Chromium OR a system Chrome (auto-detected). No npm install needed
// if a system google-chrome/chromium is present (uses CDP via puppeteer-core-less driver).
//
// Output: frames/0000001.png ... ready for scripts/encode.sh
//
// Why a system-Chrome path exists: in locked-down sandboxes Playwright's browser download
// may be blocked, but a system Chrome (e.g. /usr/bin/google-chrome) is often present.

import { spawn } from "node:child_process";
import { mkdirSync, existsSync, writeFileSync, rmSync } from "node:fs";
import { resolve, isAbsolute } from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import http from "node:http";
import net from "node:net";

// Resolve optional deps (ws, playwright, pngjs) from the CURRENT WORKING DIR's
// node_modules first (where a project installs them), then from this script's location.
// ESM dynamic import() ignores NODE_PATH, so we resolve a path explicitly.
async function loadDep(name) {
  for (const base of [resolve(process.cwd(), "noop.js"), import.meta.url]) {
    try {
      const req = createRequire(typeof base === "string" ? base : base);
      const p = req.resolve(name);
      return (await import(pathToFileURL(p).href)).default ?? (await import(pathToFileURL(p).href));
    } catch {}
  }
  // last resort: bare specifier (works if installed where node looks by default)
  try { return (await import(name)).default ?? (await import(name)); } catch {}
  return null;
}

function arg(name, def = undefined) {
  const i = process.argv.indexOf(`--${name}`);
  if (i >= 0 && i + 1 < process.argv.length) return process.argv[i + 1];
  if (process.argv.includes(`--${name}`)) return true;
  return def;
}

const HTML = arg("html");
const OUT = resolve(arg("out", "./frames"));
const FPS = parseInt(arg("fps", "30"), 10);
const WIDTH = parseInt(arg("width", "1920"), 10);
const HEIGHT = parseInt(arg("height", "1080"), 10);
const SCALE = parseFloat(arg("scale", "1"));
const START = parseInt(arg("start", "0"), 10);
let DURATION = arg("duration") ? parseFloat(arg("duration")) : null;
let END = arg("end") ? parseInt(arg("end"), 10) : null;

if (!HTML) {
  console.error("ERROR: --html <path|url> required");
  process.exit(2);
}
const htmlUrl = /^https?:\/\//.test(HTML)
  ? HTML
  : "file://" + (isAbsolute(HTML) ? HTML : resolve(HTML));

mkdirSync(OUT, { recursive: true });

function findChrome() {
  const candidates = [
    process.env.CHROME_BIN,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].filter(Boolean);
  for (const c of candidates) if (existsSync(c)) return c;
  return null;
}

async function getFreePort() {
  return new Promise((res) => {
    const srv = net.createServer();
    srv.listen(0, () => { const p = srv.address().port; srv.close(() => res(p)); });
  });
}

// Minimal CDP client over the DevTools WebSocket (no deps).
async function cdp(port) {
  // fetch the page target ws url
  const targets = await new Promise((res, rej) => {
    http.get({ host: "127.0.0.1", port, path: "/json" }, (r) => {
      let d = ""; r.on("data", (c) => (d += c)); r.on("end", () => res(JSON.parse(d)));
    }).on("error", rej);
  });
  let target = targets.find((t) => t.type === "page") || targets[0];
  return { wsUrl: target.webSocketDebuggerUrl };
}

function bail(msg) { console.error(msg); process.exit(1); }

// Try Playwright first (cleanest). Fall back to a documented manual path.
async function withPlaywright() {
  let pw = await loadDep("playwright");
  if (pw && !pw.chromium && pw.default) pw = pw.default;
  if (!pw || !pw.chromium) return null;
  const browser = await pw.chromium.launch({
    args: ["--no-sandbox", "--disable-gpu", "--force-color-profile=srgb",
           "--disable-dev-shm-usage", "--hide-scrollbars"],
  }).catch(() => null);
  if (!browser) return null;
  const page = await browser.newPage({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: SCALE,
  });
  await page.goto(htmlUrl, { waitUntil: "networkidle" });
  await page.waitForFunction(() => {
    if (typeof window.__ready === "undefined") return true;
    return window.__ready === true || (window.__ready && window.__ready.then);
  }).catch(() => {});
  // resolve __ready if it's a promise
  await page.evaluate(async () => { if (window.__ready && window.__ready.then) await window.__ready; });

  if (DURATION == null) {
    DURATION = await page.evaluate(() => window.__duration || null);
    if (!DURATION) bail("ERROR: --duration not given and window.__duration missing");
  }
  const total = END != null ? END : Math.round(DURATION * FPS);
  console.log(`[render] playwright | ${WIDTH}x${HEIGHT}@${SCALE}x | ${FPS}fps | frames ${START}..${total}`);

  for (let f = START; f <= total; f++) {
    await page.evaluate(({ f, fps }) => {
      if (window.__setTime) return window.__setTime(f, fps);
      if (window.__seek) return window.__seek(f / fps);
      throw new Error("composition exposes neither __setTime nor __seek");
    }, { f, fps: FPS });
    // allow layout/raf to flush
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const name = String(f).padStart(7, "0") + ".png";
    await page.screenshot({ path: `${OUT}/${name}`, animations: "disabled" });
    if (f % 30 === 0) process.stdout.write(`\r[render] frame ${f}/${total}   `);
  }
  process.stdout.write("\n");
  await browser.close();
  return true;
}

// Headless-Chrome screenshot fallback (one process per frame is too slow; we use CDP).
async function withSystemChrome() {
  const chrome = findChrome();
  if (!chrome) bail(
    "ERROR: no Playwright and no system Chrome found.\n" +
    "Install one of:\n" +
    "  pnpm add -D playwright && pnpm exec playwright install chromium\n" +
    "or set CHROME_BIN to a Chrome/Chromium binary."
  );
  // ws may be unavailable; resolve from cwd/script dir
  let ws = await loadDep("ws");
  if (ws && ws.WebSocket && !ws.prototype) ws = ws.WebSocket; // normalize export shape
  if (!ws) {
    bail("ERROR: system-Chrome path needs the 'ws' package. Run (in your project dir): pnpm add ws\n" +
         "(or install playwright which bundles its own transport).");
  }
  const port = await getFreePort();
  const userDir = `/tmp/render-chrome-${port}`;
  const proc = spawn(chrome, [
    "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage",
    "--hide-scrollbars", "--force-color-profile=srgb", "--mute-audio",
    `--remote-debugging-port=${port}`, `--user-data-dir=${userDir}`,
    `--window-size=${WIDTH},${HEIGHT}`, "about:blank",
  ], { stdio: "ignore" });

  // wait for devtools
  await new Promise((res, rej) => {
    const t0 = Date.now();
    (function poll() {
      http.get({ host: "127.0.0.1", port, path: "/json/version" }, () => res())
        .on("error", () => (Date.now() - t0 > 15000 ? rej(new Error("chrome devtools timeout")) : setTimeout(poll, 200)));
    })();
  });

  const { wsUrl } = await cdp(port);
  const sock = new ws(wsUrl, { maxPayload: 256 * 1024 * 1024 });
  let id = 0; const pending = new Map();
  const send = (method, params = {}) => new Promise((res) => { const m = ++id; pending.set(m, res); sock.send(JSON.stringify({ id: m, method, params })); });
  await new Promise((res) => sock.on("open", res));
  sock.on("message", (raw) => { const m = JSON.parse(raw); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: SCALE, mobile: false });
  await send("Page.navigate", { url: htmlUrl });
  // crude load wait
  await new Promise((r) => setTimeout(r, 1500));
  const evalJs = async (expr, awaitPromise = true) => (await send("Runtime.evaluate", { expression: expr, awaitPromise, returnByValue: true })).result?.value;
  await evalJs("(async()=>{ if(window.__ready&&window.__ready.then) await window.__ready; return true; })()");

  if (DURATION == null) {
    DURATION = await evalJs("window.__duration || null");
    if (!DURATION) bail("ERROR: --duration not given and window.__duration missing");
  }
  const total = END != null ? END : Math.round(DURATION * FPS);
  console.log(`[render] system-chrome | ${WIDTH}x${HEIGHT}@${SCALE}x | ${FPS}fps | frames ${START}..${total}`);

  const { writeFileSync } = await import("node:fs");
  for (let f = START; f <= total; f++) {
    await evalJs(`(async()=>{ if(window.__setTime){window.__setTime(${f},${FPS});} else if(window.__seek){window.__seek(${f / FPS});} await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); return true; })()`);
    const data = (await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false })).data;
    writeFileSync(`${OUT}/${String(f).padStart(7, "0")}.png`, Buffer.from(data, "base64"));
    if (f % 30 === 0) process.stdout.write(`\r[render] frame ${f}/${total}   `);
  }
  process.stdout.write("\n");
  sock.close(); proc.kill("SIGKILL");
  try { rmSync(userDir, { recursive: true, force: true }); } catch {}
  return true;
}

(async () => {
  const ok = (await withPlaywright()) || (await withSystemChrome());
  if (ok) console.log(`[render] done -> ${OUT}\n[next] scripts/encode.sh ${OUT} out.mp4 ${FPS}`);
})().catch((e) => { console.error(e); process.exit(1); });
