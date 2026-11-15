# Promo video

Generates `promo/renders/demo.mp4` (30 s, 2560x1440, 60 fps) for the README / releases. Two parts:

- `promo/record/` - Playwright records one clip per feature (shopping lists, recipes, planner) from the
  running app, frame by frame, at 1290x2796 (device scale factor 3) and 60 fps.
- `promo/video/` - a Remotion project that puts the clips into an iPhone frame (status bar,
  Dynamic Island, home indicator), adds captions and zooms, and renders the video.

Outputs (`promo/renders/`, `promo/video/public/clips/`, `promo/record/out/`) are git-ignored; keep finished
videos (also older versions) in `promo/renders/`, which has its own `.gitignore`.

## Requirements

- Node 20+
- FFmpeg on `PATH` (Windows: `winget install Gyan.FFmpeg`) or set `FFMPEG=C:\path\to\ffmpeg.exe`

## Run

```bash
cd promo/record && npm install && npm run setup   # once: deps + Chromium for Playwright
cd ../video && npm install                       # once
cd ../record && npm run record                   # clips -> promo/video/public/clips
cd ../video && npm run render:hq                 # -> promo/renders/demo.mp4
```

In PowerShell 5.1 run the commands on separate lines (no `&&`).

`npm run studio` in `promo/video/` opens Remotion Studio to preview and tweak texts, timing and
zoom (`src/config.ts`, `src/Promo.tsx`, `src/zoom.ts`) without re-recording.

`render:hq` renders lossless PNG frames and encodes them with FFmpeg (CRF 11); it needs ~3 GB of
temporary disk space. The plain `npm run render` is faster but softens text while the camera moves.

## How the recording works

`promo/record/record.mjs` starts the backend and frontend if they are not running (and stops only what it
started), seeds the demo group `ZAKU-SHOWCASE` through the API (`seed.mjs`), then records:

- The page runs on Playwright's virtual clock, advanced 1/60 s at a time, and CSS animations are
  stepped by hand, so every frame is a lossless PNG screenshot. Playwright's own video and the CDP
  screencast only deliver 430x932 JPEG frames.
- `--safe-top` / `--safe-bottom` are injected so the app leaves room for the status bar and home
  indicator that Remotion draws on top.
- Clicks are logged (time and position) into `clips.json`; Remotion uses them for the zooms.

`seed.mjs` fills the group with lists, recipes, planner people and a week of meals. Recipe photos
are read from `RECIPE_PHOTOS_DIR` (default `backend/uploads/recipes`); recipes whose photo file is
missing are created without an image.
