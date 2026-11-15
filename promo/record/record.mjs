// Records one clip per app feature with Playwright, frame by frame, in high resolution.
//
// Why not Playwright's video / CDP screencast: both deliver frames at CSS-pixel size
// (430x932) as JPEG -> soft text and colour artefacts. Instead the page runs on a virtual
// clock (page.clock), we advance it 1/60 s at a time, pause/step CSS animations ourselves
// and grab a lossless PNG screenshot per frame at device scale factor 3 (1290x2796).
// FFmpeg then stitches the frames into an mp4.
//
// Output: promo/video/public/clips/<name>.mp4 + clips.json
//   clips.json: { name: { file, start: 0, end, clicks: [{ t, x, y }] } }
//   clicks: seconds from clip start, x/y normalised 0..1 (used by Remotion for zooms)
//
// Env: BASE_URL (default http://localhost:5173), GROUP_ID (seeded automatically),
//      FFMPEG (path to ffmpeg, default "ffmpeg")
import { chromium } from "playwright";
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { seedDemoGroup } from "./seed.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", ".."); // repo root (backend/, frontend/)
const outDir = path.join(here, "..", "video", "public", "clips");
const tmpDir = path.join(here, "out", "tmp");
const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const GROUP_ID = process.env.GROUP_ID ?? "ZAKU-SHOWCASE"; // the backend uppercases group ids
const VIEW = { width: 430, height: 932 }; // iPhone Pro Max proportions
const DSF = 3; // -> 1290x2796 frames
const FPS = 60; // smooth motion; all frame counts below scale with it
const DT = 1000 / FPS;

// ---------- start the app if it is not already running ----------
const children = [];
const isUp = async (url) => {
  try {
    return (await fetch(url)).status < 500;
  } catch {
    return false;
  }
};
const waitFor = async (url, ms = 60000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await isUp(url)) return;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timeout waiting for ${url}`);
};
const start = (cwd, cmd) => children.push(spawn(cmd, { cwd, shell: true, stdio: "ignore" }));
const stopAll = () => {
  for (const p of children) {
    if (process.platform === "win32") spawn("taskkill", ["/pid", String(p.pid), "/T", "/F"]);
    else p.kill();
  }
};

if (!(await isUp("http://localhost:3000/api/test"))) {
  console.log("Starting backend...");
  start(path.join(root, "backend"), "node index.js");
}
if (!(await isUp(BASE_URL))) {
  console.log("Starting frontend...");
  start(path.join(root, "frontend"), "npm run dev");
}
await waitFor("http://localhost:3000/api/test");
await waitFor(BASE_URL);
if (await seedDemoGroup(GROUP_ID)) console.log(`Seeded demo group "${GROUP_ID}"`);

// Latest *released* version = first `version: "..."` outside comments (an unreleased entry
// sits in a block comment at the top of CHANGELOG)
const changelog = readFileSync(path.join(root, "frontend/src/config/changelog.ts"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\/\/.*$/gm, "");
const latestVersion = changelog.match(/version:\s*"([^"]+)"/)?.[1] ?? "";
console.log(`Skipping the "what's new" popup for v${latestVersion}`);

rmSync(tmpDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
mkdirSync(tmpDir, { recursive: true });

const browser = await chromium.launch();
const manifest = {};
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2); // easeInOutCubic

async function recordClip(name, scenario) {
  const context = await browser.newContext({
    viewport: VIEW,
    deviceScaleFactor: DSF,
    colorScheme: "light",
    locale: "pl-PL",
  });

  await context.addInitScript(
    ({ group, version }) => {
      localStorage.setItem("has-seen-onboarding", "true");
      localStorage.setItem("has-seen-notification-prompt", "true");
      localStorage.setItem("groupId", group);
      localStorage.setItem("shopping-list-theme", "light");
      if (version) localStorage.setItem("last-seen-version", version);
    },
    { group: GROUP_ID, version: latestVersion },
  );

  // Fake iPhone safe area: the app reads --safe-top / --safe-bottom (normally only set in an
  // installed PWA), so headers sit below the status bar / island and the nav above the home bar.
  // Remotion draws the status bar, island and home indicator over these empty areas.
  await context.addInitScript(() => {
    const css = document.createElement("style");
    css.textContent =
      ":root{--safe-top:54px !important;--safe-bottom:34px !important;--edge-clearance:0px !important}";
    const add = () => document.head.appendChild(css);
    if (document.head) add();
    else addEventListener("DOMContentLoaded", add);
  });

  // Visible cursor + click ripple (screenshots have no pointer). Web Animations, so the
  // frame stepper below drives them.
  await context.addInitScript(() => {
    const mount = () => {
      const dot = document.createElement("div");
      dot.style.cssText =
        "position:fixed;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;" +
        "background:rgba(0,0,0,.28);border:2px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.3);" +
        "pointer-events:none;z-index:2147483647;transform:translate(-100px,-100px);";
      document.documentElement.appendChild(dot);
      addEventListener("mousemove", (e) => (dot.style.transform = `translate(${e.clientX}px,${e.clientY}px)`), true);
      addEventListener(
        "mousedown",
        (e) => {
          const r = document.createElement("div");
          r.style.cssText =
            "position:fixed;left:0;top:0;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;" +
            "background:rgba(249,115,22,.45);pointer-events:none;z-index:2147483646;opacity:0;";
          document.documentElement.appendChild(r);
          const at = `translate(${e.clientX}px,${e.clientY}px)`;
          r.animate(
            [
              { transform: `${at} scale(.3)`, opacity: 0.9 },
              { transform: `${at} scale(1.5)`, opacity: 0 },
            ],
            { duration: 600, easing: "cubic-bezier(0.23,1,0.32,1)" },
          ).onfinish = () => r.remove();
        },
        true,
      );
    };
    if (document.documentElement) mount();
    else addEventListener("DOMContentLoaded", mount);
  });

  const page = await context.newPage();
  await page.clock.install({ time: new Date() });

  const frameDir = path.join(tmpDir, name);
  mkdirSync(frameDir, { recursive: true });
  let recorded = 0;
  let mouse = { x: VIEW.width / 2, y: VIEW.height * 0.62 };
  const clicks = [];
  const vt = () => (recorded * DT) / 1000; // virtual time of the next recorded frame

  // Advance the page by one frame: JS timers / rAF via the fake clock, CSS animations and
  // transitions by pausing them and setting their time ourselves.
  const frame = async (record) => {
    await page.clock.runFor(DT);
    await page.evaluate((dt) => {
      for (const a of document.getAnimations()) {
        if (a.playState === "finished") continue;
        a.pause();
        a.__v = (a.__v ?? 0) + dt;
        a.currentTime = a.__v;
      }
    }, DT);
    if (record) {
      const buf = await page.screenshot({ type: "png" });
      writeFileSync(path.join(frameDir, `f${String(recorded).padStart(5, "0")}.png`), buf);
      recorded++;
    }
  };
  const frames = async (n, record = true) => {
    for (let i = 0; i < n; i++) await frame(record);
  };

  const api = {
    page,
    // Wait (unrecorded) until something shows up, e.g. after navigation / data load
    waitUntil: async (locator, maxFrames = 400) => {
      for (let i = 0; i < maxFrames; i++) {
        if (await locator.first().isVisible().catch(() => false)) return;
        await frame(false);
        await page.waitForTimeout(15); // real time for the network
      }
      throw new Error(`${name}: element never appeared`);
    },
    hold: (ms) => frames(Math.round(ms / DT)),
    click: async (locator) => {
      const el = locator.first();
      await el.waitFor({ state: "visible", timeout: 15000 });
      await el.scrollIntoViewIfNeeded();
      const box = await el.boundingBox();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      const steps = Math.round((24 * FPS) / 30);
      const from = { ...mouse };
      for (let i = 1; i <= steps; i++) {
        const k = ease(i / steps);
        await page.mouse.move(from.x + (x - from.x) * k, from.y + (y - from.y) * k);
        await frame(true);
      }
      mouse = { x, y };
      await frames(Math.round((6 * FPS) / 30));
      clicks.push({ t: vt(), x: x / VIEW.width, y: y / VIEW.height });
      await page.mouse.click(x, y);
      await frame(true);
    },
    // Smooth scroll of the main content area
    scrollMain: async (by, ms) => {
      const n = Math.round(ms / DT);
      const start = await page.evaluate(() => document.querySelector("main")?.scrollTop ?? 0);
      for (let i = 1; i <= n; i++) {
        const y = start + by * ease(i / n);
        await page.evaluate((v) => document.querySelector("main")?.scrollTo(0, v), y);
        await frame(true);
      }
    },
  };

  try {
    await scenario(api);
  } finally {
    await context.close();
    const enc = spawnSync(
      process.env.FFMPEG ?? "ffmpeg",
      [
        "-v", "error", "-y",
        "-framerate", String(FPS),
        "-i", path.join(frameDir, "f%05d.png"),
        "-vf", "format=yuv420p",
        "-c:v", "libx264", "-crf", "12", "-preset", "medium",
        "-movflags", "+faststart",
        path.join(outDir, `${name}.mp4`),
      ],
      { stdio: "inherit" },
    );
    if (enc.status !== 0) throw new Error("ffmpeg failed - is it on PATH? (or set FFMPEG)");
    manifest[name] = { file: `clips/${name}.mp4`, start: 0, end: (recorded * DT) / 1000, clicks };
    console.log(`${name}: ${((recorded * DT) / 1000).toFixed(1)}s, ${recorded} frames, ${clicks.length} clicks`);
    rmSync(frameDir, { recursive: true, force: true });
  }
}

// Open a page, wait (real time) for `ready`, then freeze the clock so frames are stepped by hand
async function open(page, url, ready) {
  await page.goto(BASE_URL + url);
  await ready.first().waitFor({ timeout: 20000 });
  await page.waitForTimeout(600); // let entry animations settle in real time
  await page.clock.pauseAt(new Date(Date.now() + 1000));
}

try {
  // Feature 1: shopping lists - open a list, tick items off
  await recordClip("lists", async ({ page, waitUntil, hold, click }) => {
    await open(page, "/shopping", page.locator(".shopping-lists-list .cursor-pointer"));
    await hold(1100);
    await click(page.locator(".shopping-lists-list .cursor-pointer"));
    await waitUntil(page.getByRole("checkbox"));
    await hold(900);
    for (let i = 0; i < 3; i++) {
      await click(page.getByRole("checkbox").nth(i));
      await hold(600);
    }
    await hold(900);
  });

  // Feature 2: recipes - open a recipe, scroll through it
  await recordClip("recipes", async ({ page, waitUntil, hold, click, scrollMain }) => {
    await open(page, "/recipes", page.getByText("Krem z dyni").first());
    await hold(1200);
    await click(page.getByText("Krem z dyni").first());
    await waitUntil(page.getByText("Składniki", { exact: false }));
    await hold(1500);
    await scrollMain(420, 1600);
    await hold(1000);
  });

  // Feature 3: meal planner - switch days
  const dayLabel = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toLocaleDateString("pl-PL", { day: "numeric", month: "long" }); // e.g. "16 listopada"
  };
  await recordClip("planner", async ({ page, hold, click }) => {
    await open(page, "/planner", page.getByText("Owsianka z owocami").first());
    await hold(1500);
    await click(page.locator(`[aria-label*="${dayLabel(1)}"]`));
    await hold(1200);
    await click(page.locator(`[aria-label*="${dayLabel(2)}"]`));
    await hold(1200);
  });
} finally {
  await browser.close();
  writeFileSync(path.join(outDir, "clips.json"), JSON.stringify(manifest, null, 2));
  rmSync(tmpDir, { recursive: true, force: true });
  stopAll();
}
