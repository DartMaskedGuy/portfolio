import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = `${site.name} — ${site.role}`;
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
          justifyContent: "space-between",
          padding: 72,
          background:
            "radial-gradient(70% 90% at 90% 0%, rgba(15,122,214,0.55), transparent 60%), radial-gradient(50% 60% at 0% 100%, rgba(84,197,248,0.25), transparent 70%), #07080a",
          color: "#eef0f2",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 24, color: "#9aa1ab" }}>
          <div style={{ width: 14, height: 14, borderRadius: 99, background: "#4ade80" }} />
          Available for new opportunities · {site.location}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: -5, lineHeight: 0.95 }}>{site.firstName}</div>
          <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: -5, lineHeight: 0.95, color: "#54c5f8" }}>
            {site.lastName}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#9aa1ab" }}>
          <span>{site.role} · Fintech · Real-time · Mobile</span>
          <span>@{site.handle}</span>
        </div>
      </div>
    ),
    size,
  );
}
