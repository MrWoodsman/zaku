import { Easing, interpolate } from "remotion";
import type { Click } from "./config";

const ease = Easing.bezier(0.23, 1, 0.32, 1);
const easeInOut = Easing.bezier(0.77, 0, 0.175, 1);

type Cluster = { clicks: Click[] };

// Clicks closer than this share one zoom (the camera glides between them instead of
// zooming out and in again)
const GAP = 2.4;
const LEAD_IN = 0.7;
const LEAD_OUT = 1.3;

const cluster = (clicks: Click[]): Cluster[] => {
  const out: Cluster[] = [];
  for (const c of clicks) {
    const last = out.at(-1);
    if (last && c.t - last.clicks.at(-1)!.t < GAP) last.clicks.push(c);
    else out.push({ clicks: [c] });
  }
  return out;
};

// Camera state for clip-local time `lt`: how far we are zoomed (0..1) and where it looks
// (normalised point on the phone screen).
export const camera = (lt: number, clicks: Click[]) => {
  for (const { clicks: cs } of cluster(clicks)) {
    const first = cs[0].t;
    const last = cs.at(-1)!.t;
    if (lt < first - LEAD_IN || lt > last + LEAD_OUT) continue;
    const w = interpolate(lt, [first - LEAD_IN, first - 0.05, last + 0.55, last + LEAD_OUT], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });
    const x =
      cs.length === 1
        ? cs[0].x
        : interpolate(lt, cs.map((c) => c.t), cs.map((c) => c.x), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut });
    const y =
      cs.length === 1
        ? cs[0].y
        : interpolate(lt, cs.map((c) => c.t), cs.map((c) => c.y), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut });
    return { w, x, y };
  }
  return { w: 0, x: 0.5, y: 0.5 };
};
