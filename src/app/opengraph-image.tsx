import { ImageResponse } from "next/og";

// Preview card shown when a link is shared (WhatsApp, Telegram, X, Facebook). English only: the built-in OG font has no Devanagari.
export const alt = "UP TGT / PGT Sanskrit Mock Tests 2026 – free practice sets";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#93c5fd", fontWeight: 600 }}>UPESSC 2026 · TGT + PGT Sanskrit</div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 800, marginTop: 18, lineHeight: 1.1 }}>UP TGT / PGT Sanskrit Mock Tests</div>
        <div style={{ display: "flex", fontSize: 34, marginTop: 28, color: "#e2e8f0" }}>
          90 Sanskrit + 30 GK · +3 / −1 · text-wise tests
        </div>
        <div style={{ display: "flex", fontSize: 30, marginTop: 14, color: "#cbd5e1" }}>Real 2021 paper with official answer key · Hindi solutions</div>
      </div>
    ),
    size,
  );
}
