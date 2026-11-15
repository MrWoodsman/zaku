import { Composition } from "remotion";
import { Promo } from "./Promo";
import { FPS, OUTPUT, TOTAL_FRAMES } from "./config";

export const Root = () => (
  <Composition id="Promo" component={Promo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={OUTPUT.w} height={OUTPUT.h} />
);
