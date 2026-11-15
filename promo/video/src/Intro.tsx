import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT } from "./config";

export const Intro = ({ duration }: { duration: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (d: number) => spring({ frame: frame - d, fps, config: { damping: 26, stiffness: 110 } });
  const name = s(6);
  const out = interpolate(frame, [duration - 50, duration - 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lines: [string, string][] = [
    ["Wspólna lista zakupów, przepisów i planów.", COLORS.muted],
    ["Bez logowania.", COLORS.text],
  ];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT, opacity: out, translate: `0 ${(1 - out) * -50}px` }}>
      <div
        style={{
          fontSize: 240,
          fontWeight: 800,
          letterSpacing: -12,
          lineHeight: 1,
          color: COLORS.text,
          opacity: name,
          transform: `translateY(${(1 - name) * 30}px)`,
        }}
      >
        Zaku
        <span style={{ color: COLORS.accent }}>.</span>
      </div>
      <div style={{ marginTop: 40, textAlign: "center" }}>
        {lines.map(([text, color], i) => {
          const p = s(30 + i * 12);
          return (
            <div
              key={text}
              style={{ fontSize: 46, fontWeight: i === 1 ? 600 : 400, lineHeight: 1.4, letterSpacing: -0.5, color, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}
            >
              {text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
