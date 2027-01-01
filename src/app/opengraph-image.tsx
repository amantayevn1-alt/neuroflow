import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.brand.name} — AI solutions for business`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Встроенный шрифт ImageResponse не гарантирует кириллицу, поэтому текст на картинке — латиницей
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
          padding: "80px",
          background: "radial-gradient(circle at 80% 20%, rgba(59,130,246,0.45), transparent 50%), radial-gradient(circle at 10% 90%, rgba(139,92,246,0.35), transparent 50%), #080B12",
          color: "#F8FAFC",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 8, color: "#60A5FA", fontWeight: 700 }}>
          GPT ASSISTANTS · AI AGENTS · AUTOMATION
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 120, fontWeight: 800, letterSpacing: 6 }}>
          {siteConfig.brand.name}
        </div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 36, color: "#94A3B8" }}>
          AI solutions for business · from $100
        </div>
      </div>
    ),
    size,
  );
}
