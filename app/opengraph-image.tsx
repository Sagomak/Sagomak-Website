import { ImageResponse } from "next/og";

import { OG_COLORS, OG_CONTENT_TYPE, OG_SIZE, markDataUri, ogFonts } from "@/lib/og";
import { particleFieldDataUri } from "@/lib/og-particles";
import { SITE_NAME, STUDIO_DESCRIPTION } from "@/lib/site";

/**
 * The site's default link preview. Metadata files cascade, so this covers the
 * homepage, /blog, the series pages and the legal pages, and any post that
 * does not generate one of its own.
 *
 * The mark and the studio line over an amber particle vortex, the still
 * version of the home page's Cosmic Odyssey.
 */
export const alt = `${SITE_NAME}. ${STUDIO_DESCRIPTION}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

const AMBER_TEXT = "#955708";

/* The mantra on three set lines, as on the home page:
   "We are Sagomak," / "developing the next generation of human-to-machine" /
   "interaction software". */
type Word = [string, React.CSSProperties];
const plain = (text: string): Word[] => text.split(" ").map((w) => [w, {}]);
const MANTRA: Word[][] = [
  [...plain("We are"), ["Sagomak,", { color: AMBER_TEXT, fontWeight: 500 }]],
  [...plain("developing the next generation of"), ["human-to-machine", { fontWeight: 500 }]],
  plain("interaction software"),
];

export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: OG_COLORS.canvas,
          fontFamily: "Geist",
        }}
      >
        <img
          src={particleFieldDataUri()}
          width={OG_SIZE.width}
          height={OG_SIZE.height}
          style={{ position: "absolute", top: 0, left: 0 }}
        />
        <img src={markDataUri()} width={84} height={84} style={{ borderRadius: 20 }} />
        {/* The mantra, as the home page sets it: the name in amber, the
            key phrase in the heavier weight. Satori has no inline layout,
            so each line is a flex row of words. */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginTop: 30,
            fontSize: 36,
            lineHeight: 1.4,
            color: OG_COLORS.ink,
          }}
        >
          {MANTRA.map((line, i) => (
            <div key={i} style={{ display: "flex", columnGap: 9 }}>
              {line.map(([word, style], j) => (
                <span key={j} style={style}>
                  {word}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: ogFonts() },
  );
}
