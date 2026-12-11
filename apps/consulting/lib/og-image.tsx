import { readFileSync } from "node:fs";
import path from "node:path";

import type { Locale } from "@opaso/i18n";
import { consultingOgPalette } from "@opaso/tokens";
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

type OgPage = "home" | "rates" | "dueDiligence";

/**
 * The card's copy (CONSULT-17): the page's headline, a short offer line and
 * the page's CTA. The rate card and the due diligence page add their label
 * from the eyebrow ("RATE CARD 2027", "FOR INVESTORS"), so a shared link
 * reads as that page.
 */
export function ogCopy(page: OgPage, locale: Locale) {
  const copy = content(locale)[page];
  return {
    label:
      page !== "home"
        ? copy.hero.eyebrow.replace(/^◈\s*/, "").replace(/\s*—.*$/, "")
        : null,
    lead: copy.hero.heading.lead.trimEnd(),
    accent: copy.hero.heading.accent,
    offer: copy.meta.card.offer,
    cta: copy.meta.card.cta,
  };
}

/**
 * The Open Graph card for a page and locale (SEO-01, CONSULT-17), in the
 * dark design canvas: the consulting.opa.so wordmark over a hairline, the
 * headline with its accent in red, one offer line and the Health Check
 * button. Text keeps an 80 px margin, so crops on WhatsApp, LinkedIn and X
 * leave it whole.
 */
export function createOgImage(page: OgPage, locale: Locale) {
  const card = ogCopy(page, locale);
  const { ink, cream, body, muted, rule, red, button } = consultingOgPalette;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "56px 80px 64px",
        background: ink,
        color: cream,
        fontFamily: "Inter",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingBottom: 24,
          borderBottom: `1px solid ${rule}`,
        }}
      >
        <div
          style={{ display: "flex", fontSize: 36, letterSpacing: "-0.04em" }}
        >
          <span style={{ color: muted }}>consulting.</span>
          <span>opa.so</span>
        </div>
        {card.label ? (
          <span
            style={{
              fontSize: 18,
              letterSpacing: "0.14em",
              color: red,
            }}
          >
            {card.label}
          </span>
        ) : null}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 80,
            lineHeight: 1,
            letterSpacing: "-0.045em",
          }}
        >
          <span>{card.lead}</span>
          <span style={{ color: red }}>{card.accent}</span>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 30,
            lineHeight: 1.3,
            letterSpacing: "-0.01em",
            color: body,
            maxWidth: 900,
          }}
        >
          {card.offer}
        </div>
      </div>

      <div style={{ display: "flex" }}>
        <div
          style={{
            display: "flex",
            padding: "18px 28px",
            background: button,
            color: cream,
            fontSize: 22,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          {`${card.cta} →`}
        </div>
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
