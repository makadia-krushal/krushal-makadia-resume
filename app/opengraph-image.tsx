import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";

/*
 * The link-preview image (Open Graph), 1200 x 630.
 *
 * It is rendered once at build time and served as a static PNG, so crawlers get it
 * instantly. Next.js adds og:image (with width, height, type and alt) to every page
 * automatically, as an absolute URL built from metadataBase in app/layout.tsx.
 *
 * Fonts are the site's own faces, kept as TTF files in assets/og (all SIL Open Font
 * Licence): Anton for the display type, Geist and Geist Mono for text and labels,
 * Caveat for the handwritten note.
 */
export const alt = site.imageAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const SPRING = "#F3F3E9";
const RED = "#E33529";
const INK = "#1C1B1A";

const font = (file: string) => readFile(join(process.cwd(), "assets/og", file));

/** One corner crop mark, like the printer's marks used across the site. */
function Crop({ x, y }: { x: "left" | "right"; y: "top" | "bottom" }) {
  return (
    <div
      style={{
        position: "absolute",
        [x]: 28,
        [y]: 28,
        width: 22,
        height: 22,
        display: "flex",
        [`border${y === "top" ? "Top" : "Bottom"}`]: `2px solid ${INK}`,
        [`border${x === "left" ? "Left" : "Right"}`]: `2px solid ${INK}`,
      }}
    />
  );
}

/** A small cluster of square pixels: the site's pixel motif. */
const PIXELS: [number, number, string][] = [
  [0, 0, RED],
  [1, 0, RED],
  [1, 1, RED],
  [2, 1, INK],
  [0, 2, RED],
  [2, 2, RED],
  [3, 3, RED],
];

export default async function OgImage() {
  const [anton, geist, mono, caveat] = await Promise.all([
    font("Anton-Regular.ttf"),
    font("Geist-Regular.ttf"),
    font("GeistMono-Medium.ttf"),
    font("Caveat-SemiBold.ttf"),
  ]);

  const disciplines = ["UI/UX", "Product", "Visual", "Graphic", "Design systems", "AI-assisted"];
  const host = new URL(site.url).host;

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: SPRING,
          color: INK,
          fontFamily: "Geist",
        }}
      >
        {/* The ink ticker bar from the top of the site. */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: 44,
            padding: "0 72px",
            background: INK,
            color: SPRING,
            fontFamily: "Geist Mono",
            fontSize: 15,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          {disciplines.map((d, i) => (
            <div key={d} style={{ display: "flex", alignItems: "center" }}>
              {i > 0 && <div style={{ width: 6, height: 6, margin: "0 18px", background: RED }} />}
              {d}
            </div>
          ))}
        </div>

        <div style={{ position: "relative", display: "flex", flexDirection: "column", flex: 1, padding: "46px 72px 52px" }}>
          <Crop x="left" y="bottom" />
          <Crop x="right" y="bottom" />

          {/* Label row: who, and the KM mark. */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", fontFamily: "Geist Mono", fontSize: 17, letterSpacing: 2, textTransform: "uppercase" }}>
              <span style={{ color: RED }}>[</span>
              <span style={{ margin: "0 10px" }}>Portfolio · Krushal Makadia</span>
              <span style={{ color: RED }}>]</span>
            </div>
            <div style={{ display: "flex", fontFamily: "Anton", fontSize: 40, lineHeight: 1, color: RED }}>KM</div>
          </div>

          {/* The headline, in the site's display face. */}
          <div style={{ display: "flex", alignItems: "flex-end", marginTop: 26 }}>
            <div style={{ display: "flex", fontFamily: "Anton", fontSize: 176, lineHeight: 0.9, textTransform: "uppercase" }}>
              <span>Meet</span>
              <span style={{ color: RED, marginLeft: 34 }}>Krushal.</span>
            </div>
            <div style={{ position: "relative", display: "flex", width: 64, height: 64, marginLeft: 26, marginBottom: 6 }}>
              {PIXELS.map(([cx, cy, c], i) => (
                <div key={i} style={{ position: "absolute", left: cx * 15, top: cy * 15, width: 13, height: 13, background: c }} />
              ))}
            </div>
          </div>

          <div style={{ display: "flex", fontFamily: "Anton", fontSize: 52, lineHeight: 1, marginTop: 14, textTransform: "uppercase" }}>
            A UI/UX &amp; Product Designer.
          </div>

          {/* Bottom row: what I do, a handwritten note, and the address. */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: "auto" }}>
            <div style={{ display: "flex", flexDirection: "column", maxWidth: 680 }}>
              <div style={{ display: "flex", width: 56, height: 3, background: RED, marginBottom: 18 }} />
              <div style={{ display: "flex", fontSize: 23, lineHeight: 1.4 }}>{site.description}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
              <div style={{ display: "flex", fontFamily: "Caveat", fontSize: 38, color: RED, transform: "rotate(-3deg)", marginBottom: 14 }}>
                hello, pixel.
              </div>
              <div style={{ display: "flex", fontFamily: "Geist Mono", fontSize: 16, letterSpacing: 2, textTransform: "uppercase" }}>
                {host}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Anton", data: anton, weight: 400, style: "normal" },
        { name: "Geist", data: geist, weight: 400, style: "normal" },
        { name: "Geist Mono", data: mono, weight: 500, style: "normal" },
        { name: "Caveat", data: caveat, weight: 600, style: "normal" },
      ],
    },
  );
}
