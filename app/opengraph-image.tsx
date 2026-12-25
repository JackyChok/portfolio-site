import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = `${site.title}. ${site.description}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The picture a shared link shows. It uses the built-in font, so the build needs no network.
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 96, background: "#F4F7F2", color: "#14261E" }}>
        <div style={{ fontSize: 120, letterSpacing: -3 }}>{site.title}</div>
        <div style={{ fontSize: 42, lineHeight: 1.4, marginTop: 28, textWrap: "balance" }}>{site.description}</div>
      </div>
    ),
    size,
  );
}
