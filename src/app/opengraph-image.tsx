import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          backgroundColor: "#eae6de",
          color: "#16222f",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              backgroundColor: "#226192",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            N
          </div>
          <span style={{ fontSize: "34px", fontWeight: 700 }}>NestCircle</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "54px", fontWeight: 700, lineHeight: 1.15 }}>
            Find Your People. Find Your Place. Live with Trust.
          </div>
          <div style={{ fontSize: "26px", color: "#3f4b57" }}>
            Flatmate matching, verified rental and sale properties, and shared-living tools.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "24px",
            fontSize: "20px",
            color: "#226192",
            fontWeight: 700,
          }}
        >
          <span>People + Place Matching</span>
          <span>•</span>
          <span>English, Hindi &amp; Hinglish AI</span>
          <span>•</span>
          <span>Clash Report &amp; House Rules</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
