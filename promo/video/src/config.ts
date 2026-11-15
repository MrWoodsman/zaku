import clipsJson from "../public/clips/clips.json";
import { loadFont } from "@remotion/google-fonts/Inter";

export const { fontFamily: FONT } = loadFont("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin", "latin-ext"],
});

export const FPS = 60;
export const TOTAL_FRAMES = 30 * FPS; // 1800
// Layout is authored on a 1920x1080 canvas and scaled up to the 2K output
export const DESIGN = { w: 1920, h: 1080 };
export const OUTPUT = { w: 2560, h: 1440 };

export type Click = { t: number; x: number; y: number };
export type Clip = { file: string; start: number; end: number; clicks: Click[] };
export const clips = clipsJson as Record<"lists" | "recipes" | "planner", Clip>;

// Palette: neutral, one accent (the app's orange)
export const COLORS = {
  bg: "#f5f5f7",
  text: "#1d1d1f",
  muted: "#6e6e73",
  line: "#d2d2d7",
  accent: "#f97316",
};

const S = (s: number) => Math.round(s * FPS);

// Phone sits on the right (text left) or on the left (text right)
export const PHONE_RIGHT_X = 1090;
export const PHONE_LEFT_X = 360;

// 0-4 s intro | 4-12 lists | 12-18.5 recipes | 18.5-25 planner | 25-30 outro
export const INTRO = { from: 0, duration: S(4) };
export const FEATURES = [
  {
    key: "lists" as const,
    index: "01",
    from: S(4),
    lead: S(1), // clip starts playing this long before the scene (phone is rising in)
    duration: S(8),
    title: "Listy zakupów",
    text: "Jedna lista na wszystkich telefonach domowników.",
    bullets: ["Ilość i jednostka przy każdym produkcie", "Odhaczanie kupionych jednym dotknięciem", "Tyle list, ile potrzebujesz"],
    side: "right" as const,
  },
  {
    key: "recipes" as const,
    index: "02",
    from: S(12),
    lead: 0,
    duration: S(6.5),
    title: "Przepisy",
    text: "Składniki i kroki w jednym miejscu.",
    bullets: ["Przeliczanie porcji", "Zdjęcia, czas i lista składników", "Składniki prosto na listę zakupów"],
    side: "left" as const,
  },
  {
    key: "planner" as const,
    index: "03",
    from: S(18.5),
    lead: 0,
    duration: S(6.5),
    title: "Planer posiłków",
    text: "Śniadanie, obiad i kolacja na cały tydzień.",
    bullets: ["Przepisy z aplikacji lub własne posiłki", "Osoby z własnym kolorem", "Lista zakupów z planu jednym kliknięciem"],
    side: "right" as const,
  },
];
export type FeatureDef = (typeof FEATURES)[number];

export const OUTRO = { from: S(25), duration: S(5) };

// How fast a clip plays so its useful part fills the scene
export const rateFor = (f: FeatureDef) => {
  const clip = clips[f.key];
  const clipLen = Math.max(0.5, clip.end - clip.start - 0.3);
  const sceneSec = (f.duration + f.lead) / FPS;
  return Math.min(1.4, Math.max(0.6, clipLen / sceneSec));
};
