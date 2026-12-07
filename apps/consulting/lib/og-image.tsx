import { readFileSync } from "node:fs";
import path from "node:path";

import type { Locale } from "@opaso/i18n";
import { ogPalette } from "@opaso/tokens";
import { ImageResponse } from "next/og";

import { content } from "@/content";

/** Open Graph image size: the 1.91:1 card every network shows. */
export const ogSize = { width: 1200, height: 630 } as const;

let interCache: ArrayBuffer | null = null;

/**
 * Inter 800, Latin subset (with Spanish accents and €): the heading font of
 * both sites. Satori needs a static font file, so this is opa.so's
 * `inter-800-latin.woff`, copied into public/fonts.
 */
function interFont(): ArrayBuffer {
  if (interCache) return interCache;
  const buffer = readFileSync(
    path.join(process.cwd(), "public/fonts/inter-800-latin.woff"),
  );
  interCache = new Uint8Array(buffer).buffer;
  return interCache;
}

type OgPage = "home" | "rates";

/** The page's hero, as text for the card. */
export function ogCopy(page: OgPage, locale: Locale) {
  const copy = content(locale);
  const hero = page === "home" ? copy.home.hero : copy.rates.hero;
  return {
    eyebrow: hero.eyebrow.replace(/^●\s*/, ""),
    lead: hero.heading.lead.trimEnd(),
    accent: hero.heading.accent,
    intro: hero.intro,
    footer:
      page === "home"
        ? copy.home.header.location.replace(/^●\s*/, "")
        : copy.rates.header.badge,
    address: `consulting.opa.so/${locale}${page === "rates" ? "/rates" : ""}`,
  };
}

/**
 * The Open Graph card for a page and locale (SEO-01): the page's own hero
 * copy on the shared OG palette (@opaso/tokens), in Inter 800.
 */
export function createOgImage(page: OgPage, locale: Locale) {
  const card = ogCopy(page, locale);
  const { ink, cream, red, muted } = ogPalette;
  const label = {
    fontSize: 18,
    letterSpacing: "0.18em",
    textTransform: "uppercase" as const,
    color: muted,
  };

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "48px 64px",
        background: ink,
        color: cream,
        fontFamily: "Inter",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          paddingBottom: 20,
          borderBottom: `2px solid ${cream}`,
        }}
      >
        <div
          style={{ display: "flex", fontSize: 34, letterSpacing: "-0.02em" }}
        >
          <span style={{ color: muted }}>consulting.</span>
          <span>opa.so</span>
        </div>
        <span style={label}>{card.eyebrow}</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 88,
            lineHeight: 1,
            letterSpacing: "-0.04em",
          }}
        >
          <span>{card.lead}</span>
          <span style={{ color: red }}>{card.accent}</span>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 26,
            lineHeight: 1.35,
            color: muted,
            maxWidth: 1000,
          }}
        >
          {card.intro}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          paddingTop: 20,
          borderTop: `1px solid ${muted}`,
          ...label,
        }}
      >
        <span>{card.footer}</span>
        <span style={{ color: cream }}>{card.address}</span>
      </div>
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: "Inter", data: interFont(), weight: 800, style: "normal" },
      ],
    },
  );
}
