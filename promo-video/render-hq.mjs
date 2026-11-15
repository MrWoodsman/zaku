// High-quality render: Remotion renders lossless PNG frames, FFmpeg encodes them itself.
//
// Why: Remotion's built-in H.264 encode softens text while the camera zooms/pans (moving frames
// get coarser quantisation + deblocking). Here: lower CRF, slow preset, weaker deblocking,
// adaptive quantisation tuned for flat UI areas, BT.709 tags.
//
// Usage: npm run render:hq      (writes ../renders/demo.mp4, needs ffmpeg on PATH or FFMPEG=...)
// Temporary frames go to out/frames (about 3 GB) and are deleted afterwards.
import { spawnSync } from "node:child_process";
import { rmSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const frames = path.join(here, "out", "frames");
const outDir = path.resolve(here, "..", "renders"); // git-ignored output folder
mkdirSync(outDir, { recursive: true });
const target = path.join(outDir, "demo.mp4");
const ffmpeg = process.env.FFMPEG ?? "ffmpeg";
const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: here, stdio: "inherit", shell: cmd === "npx" });
  if (r.status !== 0) {
    console.error(`${cmd} failed (${r.status ?? r.error?.message})`);
    process.exit(1);
  }
};

rmSync(path.join(here, "out"), { recursive: true, force: true });
mkdirSync(frames, { recursive: true });

run("npx", ["remotion", "render", "src/index.ts", "Promo", frames, "--sequence", "--image-format=png"]);

run(ffmpeg, [
  "-v", "error", "-stats", "-y",
  "-framerate", "60",
  "-i", path.join(frames, "element-%04d.png"),
  "-c:v", "libx264",
  "-preset", "slow",
  "-crf", "11",
  "-x264-params", "aq-mode=3:deblock=-1,-1:no-dct-decimate=1",
  "-pix_fmt", "yuv420p",
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
  "-movflags", "+faststart",
  target,
]);

rmSync(path.join(here, "out"), { recursive: true, force: true });
console.log(`Done: ${target}`);
