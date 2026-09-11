import { ImageResponse } from "next/og";

export const metadataBase = new URL("https://applin.com.br");
export const runtime = "edge";
export const alt = "Applin - Currículo com IA e Score ATS";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OpenGraphImage() { return new ImageResponse(<div style={{ background: "#101828", color: "white", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, fontWeight: 700 }}>Applin</div>, size); }
