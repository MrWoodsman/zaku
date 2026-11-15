import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT, clips, rateFor, type FeatureDef } from "./config";
import { camera } from "./zoom";

// Text block beside the phone: slides in from the phone's side, bullets stagger in,
// everything steps aside while the camera is zoomed on the phone.
export const Caption = ({ f }: { f: FeatureDef }) => {
  const frame = useCurrentFrame(); // local to the Sequence (starts at f.from)
  const { fps } = useVideoConfig();
  const s = (delay: number) => spring({ frame: frame - delay, fps, config: { damping: 26, stiffness: 120 } });

  const lt = ((frame + f.lead) / fps) * rateFor(f);
  const cam = camera(lt, clips[f.key].clicks);
  const fadeOut = interpolate(frame, [f.duration - 16, f.duration - 2], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 1, 1),
  });
  const opacity = Math.min(fadeOut, Math.max(0, 1 - cam.w * 2.2));

  const dir = f.side === "right" ? -1 : 1; // text enters from the side the phone left
  const x = f.side === "right" ? 170 : 1060;
  const t0 = s(6);
  const t1 = s(12);
  const t2 = s(22);

  return (
    <div style={{ position: "absolute", left: x, top: 0, bottom: 0, width: 700, display: "flex", flexDirection: "column", justifyContent: "center", opacity, fontFamily: FONT }}>
      <div style={{ fontSize: 22, fontWeight: 600, color: COLORS.accent, letterSpacing: 1, opacity: t0, translate: `${(1 - t0) * 40 * dir}px 0` }}>
        {f.index}
      </div>
      <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.05, letterSpacing: -3, color: COLORS.text, marginTop: 14, opacity: t1, translate: `${(1 - t1) * 70 * dir}px 0` }}>
        {f.title}
      </div>
      <div style={{ fontSize: 32, lineHeight: 1.4, color: COLORS.muted, marginTop: 24, maxWidth: 620, opacity: t2, translate: `${(1 - t2) * 50 * dir}px 0` }}>
        {f.text}
      </div>
      <div style={{ marginTop: 44, display: "flex", flexDirection: "column", gap: 18 }}>
        {f.bullets.map((b, i) => {
          const p = s(34 + i * 10);
          return (
            <div key={b} style={{ display: "flex", alignItems: "center", gap: 16, opacity: p, translate: `${(1 - p) * 40 * dir}px 0` }}>
              <span style={{ width: 10, height: 10, borderRadius: 5, background: COLORS.accent, flexShrink: 0 }} />
              <span style={{ fontSize: 28, fontWeight: 500, color: COLORS.text, letterSpacing: -0.3 }}>{b}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
