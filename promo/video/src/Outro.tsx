import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT } from "./config";

const chips = ["Listy zakupów", "Przepisy", "Planer", "Kaucje"];

export const Outro = ({ duration }: { duration: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const out = interpolate(frame, [duration - 20, duration], [1, 0], { extrapolateLeft: "clamp" });
  const s = (d: number) => spring({ frame: frame - d, fps, config: { damping: 24, stiffness: 110 } });
  const a = s(6);
  const b = s(20);
  const c = s(44);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT, opacity: Math.min(inn, out) }}>
      <div style={{ fontSize: 180, fontWeight: 800, letterSpacing: -9, lineHeight: 1, color: COLORS.text, opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>
        Zaku<span style={{ color: COLORS.accent }}>.</span>
      </div>
      <div style={{ fontSize: 44, fontWeight: 400, letterSpacing: -0.5, color: COLORS.muted, marginTop: 24, opacity: b, transform: `translateY(${(1 - b) * 20}px)` }}>
        Darmowy asystent domowy. Bez kont, wystarczy kod grupy.
      </div>
      <div style={{ display: "flex", gap: 16, marginTop: 44 }}>
        {chips.map((chip, i) => {
          const p = s(28 + i * 5);
          return (
            <div
              key={chip}
              style={{ padding: "12px 26px", borderRadius: 999, border: `1.5px solid ${COLORS.line}`, color: COLORS.text, fontSize: 26, fontWeight: 500, opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}
            >
              {chip}
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 60,
          padding: "20px 48px",
          borderRadius: 999,
          background: COLORS.text,
          color: "#fff",
          fontSize: 38,
          fontWeight: 600,
          letterSpacing: -0.3,
          opacity: c,
          transform: `translateY(${(1 - c) * 20}px)`,
        }}
      >
        github.com/MrWoodsman/zaku
      </div>
    </AbsoluteFill>
  );
};
