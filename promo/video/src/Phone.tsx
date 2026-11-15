import type React from "react";
import { FONT } from "./config";

// Recorded viewport (iPhone Pro Max proportions) shown 1:1 on the design canvas
export const SCREEN_W = 430;
export const SCREEN_H = 932;
const BEZEL = 14;
const RIM = 5;
export const FRAME = BEZEL + RIM; // outer edge -> screen
export const PHONE_W = SCREEN_W + FRAME * 2;
export const PHONE_H = SCREEN_H + FRAME * 2;

const SAFE_TOP = 54; // matches --safe-top used while recording

const button = (top: number, height: number, side: "left" | "right"): React.CSSProperties => ({
  position: "absolute",
  top,
  height,
  width: 5,
  [side]: -4,
  borderRadius: 2,
  background: "linear-gradient(90deg, #5a5a5e, #8e8e93 50%, #5a5a5e)",
});

const StatusBar = () => (
  <div
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: SAFE_TOP,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "6px 34px 0 44px",
      fontFamily: FONT,
      color: "#000",
      fontWeight: 600,
      fontSize: 17,
      letterSpacing: -0.2,
    }}
  >
    <span>9:41</span>
    <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
      <svg width="19" height="12" viewBox="0 0 19 12" fill="#000">
        <rect x="0" y="8" width="3" height="4" rx="1" />
        <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
        <rect x="10" y="3" width="3" height="9" rx="1" />
        <rect x="15" y="0" width="3" height="12" rx="1" />
      </svg>
      <svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round">
        <path d="M1.5 4.2a10 10 0 0 1 14 0" />
        <path d="M4.2 7a6 6 0 0 1 8.6 0" />
        <circle cx="8.5" cy="10" r="1.2" fill="#000" stroke="none" />
      </svg>
      <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
        <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" stroke="#000" opacity="0.4" />
        <rect x="2" y="2" width="20" height="9" rx="2.2" fill="#000" />
        <path d="M25 4.5v4c.8-.3 1.5-1.1 1.5-2s-.7-1.7-1.5-2Z" fill="#000" opacity="0.45" />
      </svg>
    </span>
  </div>
);

// Hardware + system chrome; the app recordings are passed in as children
export const Phone = ({ children }: { children: React.ReactNode }) => (
  <div style={{ position: "relative", width: PHONE_W, height: PHONE_H }}>
    <div style={button(150, 34, "left")} />
    <div style={button(210, 62, "left")} />
    <div style={button(284, 62, "left")} />
    <div style={button(230, 98, "right")} />
    <div
      style={{
        width: PHONE_W,
        height: PHONE_H,
        boxSizing: "border-box",
        borderRadius: 76,
        padding: BEZEL,
        background: "#000",
        border: `${RIM}px solid #3a3a3e`,
        boxShadow: "0 50px 100px -20px rgba(0,0,0,.28), 0 20px 40px -20px rgba(0,0,0,.2)",
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 58, overflow: "hidden", background: "#fff" }}>
        {children}
        <StatusBar />
        {/* Dynamic Island */}
        <div style={{ position: "absolute", top: 11, left: "50%", width: 122, height: 35, marginLeft: -61, borderRadius: 20, background: "#000" }} />
        {/* Home indicator */}
        <div style={{ position: "absolute", bottom: 8, left: "50%", width: 140, height: 5, marginLeft: -70, borderRadius: 3, background: "#000" }} />
      </div>
    </div>
  </div>
);
