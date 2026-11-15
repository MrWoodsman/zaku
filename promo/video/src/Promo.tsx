import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "./Background";
import { Caption } from "./Caption";
import { Intro } from "./Intro";
import { Outro } from "./Outro";
import { FRAME, PHONE_H, PHONE_W, Phone, SCREEN_H, SCREEN_W } from "./Phone";
import { DESIGN, FEATURES, INTRO, OUTRO, OUTPUT, PHONE_LEFT_X, PHONE_RIGHT_X, clips, rateFor } from "./config";
import { camera } from "./zoom";

const CLIP_W = 1290; // recorded at device scale factor 3
const CLIP_H = 2796;
const ZOOM = 2.1; // the whole phone scales; it may run off the edge of the frame
const PHONE_Y = (DESIGN.h - PHONE_H) / 2;
const OFFSCREEN_Y = DESIGN.h + 120;
const glide = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Promo = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const S = (s: number) => Math.round(s * fps);

  // One phone for the whole video: rises in at the end of the intro, slides side to side
  // between scenes, drops out for the outro
  const phoneY = interpolate(frame, [0, S(3.1), S(4.3), S(24.6), S(25.6)], [OFFSCREEN_Y, OFFSCREEN_Y, PHONE_Y, PHONE_Y, OFFSCREEN_Y], { ...clamp, easing: glide });
  const phoneX = interpolate(frame, [0, S(11.4), S(12.7), S(17.9), S(19.2)], [PHONE_RIGHT_X, PHONE_RIGHT_X, PHONE_LEFT_X, PHONE_LEFT_X, PHONE_RIGHT_X], { ...clamp, easing: glide });

  // Camera: the clicked point glides to the middle of the frame while the whole phone scales
  const active = FEATURES.find((f) => frame >= f.from - f.lead && frame < f.from + f.duration);
  const cam = active
    ? camera(((frame - (active.from - active.lead)) / fps) * rateFor(active), clips[active.key].clicks)
    : { w: 0, x: 0.5, y: 0.5 };
  const px = FRAME + cam.x * SCREEN_W;
  const py = FRAME + cam.y * SCREEN_H;
  const dx = (DESIGN.w / 2 - (phoneX + px)) * cam.w;
  const dy = (DESIGN.h / 2 - (phoneY + py)) * cam.w;
  const zoom = 1 + (ZOOM - 1) * cam.w;

  return (
    <AbsoluteFill>
      {/* Everything is laid out on 1920x1080 and scaled to the 2560x1440 output */}
      <div style={{ width: DESIGN.w, height: DESIGN.h, transform: `scale(${OUTPUT.w / DESIGN.w})`, transformOrigin: "0 0", position: "relative", overflow: "hidden" }}>
        <Background />

        <Sequence from={INTRO.from} durationInFrames={INTRO.duration}>
          <Intro duration={INTRO.duration} />
        </Sequence>

        {FEATURES.map((f) => (
          <Sequence key={f.key} from={f.from} durationInFrames={f.duration}>
            <Caption f={f} />
          </Sequence>
        ))}

        <div style={{ position: "absolute", left: phoneX, top: phoneY, width: PHONE_W, height: PHONE_H }}>
          <div style={{ width: "100%", height: "100%", transformOrigin: `${px}px ${py}px`, transform: `translate(${dx}px, ${dy}px) scale(${zoom})`, willChange: "transform" }}>
            <Phone>
              {FEATURES.map((f, i) => (
                <Sequence key={f.key} from={f.from - f.lead} durationInFrames={f.duration + f.lead + 18}>
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      opacity: i === 0 ? 1 : interpolate(frame, [f.from - 6, f.from + 10], [0, 1], clamp),
                    }}
                  >
                    {/* Native-size video scaled down by transform: Remotion extracts frames at layout size, so a 430x932 element would be upscaled (soft) once zoomed */}
                    <div style={{ width: CLIP_W, height: CLIP_H, transform: `scale(${SCREEN_W / CLIP_W})`, transformOrigin: "0 0" }}>
                      <OffthreadVideo src={staticFile(clips[f.key].file)} playbackRate={rateFor(f)} muted style={{ width: CLIP_W, height: CLIP_H }} />
                    </div>
                  </div>
                </Sequence>
              ))}
            </Phone>
          </div>
        </div>

        <Sequence from={OUTRO.from} durationInFrames={OUTRO.duration}>
          <Outro duration={OUTRO.duration} />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};
