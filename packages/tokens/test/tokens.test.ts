import { readFileSync } from "node:fs";
import path from "node:path";

import { manifestColors, ogPalette, themeColor, tileColor } from "../src";

const css = readFileSync(
  path.join(import.meta.dirname, "../src/tokens.css"),
  "utf8",
);

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/;

describe("tokens.css", () => {
  it.each([
    [":root {", "light"],
    [":root.dark {", "legacy dark"],
    [".dark {", "dark"],
    [':root[data-contrast="more"] {', "light High Contrast"],
    [':root.dark[data-contrast="more"] {', "dark High Contrast"],
  ])("defines the %s block (%s)", (selector) => {
    expect(css).toContain(`\n${selector}\n`);
  });

  it("keeps opa.so's --v3-* values (spot check across the four modes)", () => {
    expect(css).toContain("--v3-bg: #faf8f5;");
    expect(css).toContain("--v3-accent: #9b1219;");
    expect(css).toContain("--v3-accent: #b3141c;");
    expect(css).toContain("--v3-accent: #891016;");
    expect(css).toContain("--v3-accent: #eb4747;");
  });
});

describe("TS colour constants", () => {
  it("are lowercase hex colours", () => {
    const values = [
      ...Object.values(themeColor),
      tileColor,
      ...Object.values(manifestColors),
      ...Object.values(ogPalette),
    ];
    for (const value of values) expect(value).toMatch(HEX);
  });

  it("keep opa.so's browser UI, tile and manifest colours", () => {
    expect(themeColor).toEqual({ light: "#f6f1e7", dark: "#0d0c0a" });
    expect(tileColor).toBe("#0d0c0a");
    expect(manifestColors).toEqual({
      background: "#f6f1e7",
      theme: "#0d0c0a",
    });
  });

  it("keeps the light-panel muted text equal to the muted colour", () => {
    expect(ogPalette.lightPanelMuted).toBe(ogPalette.muted);
  });
});
