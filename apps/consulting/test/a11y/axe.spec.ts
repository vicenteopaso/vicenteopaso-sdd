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

for (const locale of ["en", "es"] as const) {
  for (const path of ["", "/rates"]) {
    for (const p of PRESENTATIONS) {
      test(`/${locale}${path} (${p.name}) has no WCAG 2.1 A/AA violations`, async ({
        page,
      }) => {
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
