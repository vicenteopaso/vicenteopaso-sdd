import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { uiStrings } from "../../lib/i18n";
import { setContrastHigh, setTheme } from "../support/preferences";

// WCAG 2.1 A/AA, as on opa.so (apps/opa-so/test/a11y/axe.spec.ts).
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

// The dark default accent is below 4.5:1 for small text by design, so colour
// contrast is gated on the High Contrast presentations there (WCAG G174,
// ADR-0003), exactly as on opa.so.
const PRESENTATIONS = [
  { name: "light", theme: "light", high: false, contrast: true },
  { name: "dark", theme: "dark", high: false, contrast: false },
  { name: "light, high contrast", theme: "light", high: true, contrast: true },
  { name: "dark, high contrast", theme: "dark", high: true, contrast: true },
] as const;

// The two widths of the visual tests (D-06).
const WIDTHS = [1280, 360] as const;

for (const locale of ["en", "es"] as const) {
  // The legal pages render @opaso/legal in this site's styles (OPA-05).
  for (const path of [
    "",
    "/rates",
    "/due-diligence",
    "/privacy-policy",
    "/cookie-policy",
    "/accessibility",
    "/technical-governance",
  ]) {
    for (const p of PRESENTATIONS) {
      for (const width of WIDTHS) {
        test(`/${locale}${path} (${p.name}, ${width} px) has no WCAG 2.1 A/AA violations`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 800 });
          await setTheme(page, p.theme);
          if (p.high) await setContrastHigh(page);
          await page.goto(`/${locale}${path}`, { waitUntil: "networkidle" });

          const builder = new AxeBuilder({ page }).withTags(WCAG_TAGS);
          if (!p.contrast) builder.disableRules(["color-contrast"]);
          const { violations } = await builder.analyze();
          expect(
            violations.map(
              (v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`,
            ),
          ).toEqual([]);

          const toggle = page.getByRole("button", {
            name: uiStrings(locale).highContrast,
          });
          await expect(toggle).toHaveAttribute("aria-pressed", String(p.high));
        });
      }
    }
  }
}
