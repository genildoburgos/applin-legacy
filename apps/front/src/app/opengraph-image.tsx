import { ImageResponse } from "next/og";

export const alt = "Applin - Currículo com IA e Score ATS";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const logoUrl = "https://applin.com.br/images/logo-full-large.png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background: "#f8fafc",
          color: "#112640",
          display: "flex",
          height: "100%",
          justifyContent: "center",
          position: "relative",
          width: "100%",
        }}
      >
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #dbe3ea",
            borderRadius: 28,
            boxShadow: "0 24px 70px rgba(17, 38, 64, 0.14)",
            display: "flex",
            flexDirection: "column",
            gap: 34,
            height: 510,
            justifyContent: "space-between",
            padding: "58px 68px",
            width: 1040,
          }}
        >
          <div style={{ display: "flex", height: 78, width: 520 }}>
            <img
              alt="Applin"
              src={logoUrl}
              style={{ height: 78, objectFit: "contain", objectPosition: "left center" }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div
              style={{
                color: "#6b7280",
                display: "flex",
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: 0,
              }}
            >
              Otimização de currículos para sistemas ATS
            </div>
            <div
              style={{
                color: "#112640",
                display: "flex",
                fontSize: 82,
                fontWeight: 900,
                letterSpacing: 0,
                lineHeight: 0.98,
                maxWidth: 860,
              }}
            >
              Currículo com IA
            </div>
          </div>

          <div style={{ display: "flex", gap: 18 }}>
            <div
              style={{
                alignItems: "center",
                background: "#fff7dc",
                border: "1px solid #f2b705",
                borderRadius: 16,
                color: "#112640",
                display: "flex",
                fontSize: 30,
                fontWeight: 800,
                padding: "18px 24px",
              }}
            >
              Score ATS grátis
            </div>
            <div
              style={{
                alignItems: "center",
                background: "#112640",
                borderRadius: 16,
                color: "#ffffff",
                display: "flex",
                fontSize: 30,
                fontWeight: 800,
                padding: "18px 24px",
              }}
            >
              Preview antes de baixar
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
