import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { locales } from "@/lib/i18n/locales";

// lighthouserc.js is CommonJS and can't import the TypeScript locale list,
// so it repeats it. On PRs the workflow sets LIGHTHOUSE_LOCALES=en, which
// skips pages under the other listed locales: a locale missing here would be
// audited on PRs; one listed here but not served would be harmless.
describe("lighthouserc.js", () => {
  it("lists the same locales as lib/i18n", () => {
    const source = readFileSync(
      resolve(__dirname, "../../lighthouserc.js"),
      "utf8",
    );
    const declared = /locales:\s*\[([^\]]*)\]/.exec(source)?.[1] ?? "";
    const listed = [...declared.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    expect(listed).toEqual([...locales]);
  });
});
