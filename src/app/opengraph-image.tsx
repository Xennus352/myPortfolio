import { ImageResponse } from "next/og";

export const alt =
  "Soe Moe Kyaw (Xennus) — Creative Full-Stack & 3D Web Developer · UNITECH Hackathon 2026 Champion";
export const size = {
  width: 1200,
  height: 630,
};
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
          padding: "56px 64px",
          background:
            "radial-gradient(circle at 20% 20%, #0F2744 0%, #070C18 48%, #05070E 100%)",
          color: "#F1F5F9",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "14px",
                background: "linear-gradient(135deg, #22D3EE 0%, #34D399 55%, #A78BFA 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#060911",
                fontWeight: 900,
                fontSize: "24px",
              }}
            >
              X
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "0.08em" }}>
                SMK · STUDIO OS
              </span>
              <span style={{ fontSize: "14px", color: "#94A3B8" }}>
                soemoekyaw.dev
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 20px",
              borderRadius: "999px",
              border: "1px solid rgba(52, 211, 153, 0.4)",
              background: "rgba(52, 211, 153, 0.12)",
              color: "#6EE7B7",
              fontSize: "16px",
              fontWeight: 600,
            }}
          >
            UNITECH Hackathon 2026 Champion
          </div>
        </div>

        {/* Main headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              display: "flex",
              gap: "16px",
            }}
          >
            <span>Soe Moe</span>
            <span style={{ color: "#22D3EE" }}>Kyaw</span>
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#CBD5E1",
              maxWidth: "880px",
              lineHeight: 1.4,
            }}
          >
            Creative Full-Stack & 3D Web Developer · Interactive MacBook Pro M6 Portfolio
          </div>
        </div>

        {/* Footer badges */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(148, 163, 184, 0.2)",
            paddingTop: "24px",
          }}
        >
          <div style={{ display: "flex", gap: "12px" }}>
            {["Next.js", "TypeScript", "Three.js", "GSAP", "Supabase", "React Native"].map(
              (tech) => (
                <div
                  key={tech}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "10px",
                    background: "rgba(255, 255, 255, 0.06)",
                    border: "1px solid rgba(255, 255, 255, 0.12)",
                    color: "#E2E8F0",
                    fontSize: "16px",
                  }}
                >
                  {tech}
                </div>
              )
            )}
          </div>
          <span style={{ fontSize: "16px", color: "#94A3B8" }}>
            UCSTGO · Myanmar
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
