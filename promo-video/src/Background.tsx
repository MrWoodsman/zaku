import { AbsoluteFill } from "remotion";
import { COLORS } from "./config";

// Quiet, static backdrop: a soft light vignette, nothing that competes with the UI.
export const Background = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(1400px 900px at 65% 45%, #ffffff 0%, ${COLORS.bg} 55%, #e9e9ee 100%)`,
    }}
  />
);
