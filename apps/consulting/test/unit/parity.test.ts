// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { home as enHome } from "@/content/en/home";
import { rates as enRates } from "@/content/en/rates";
import * as enShared from "@/content/en/shared";
import { home as esHome } from "@/content/es/home";
import { rates as esRates } from "@/content/es/rates";
import * as esShared from "@/content/es/shared";

/**
 * The shape of a copy value: every key, every array length, and the
 * {placeholders} in each string, so a translation can neither drop a key
 * nor lose a value the code fills in.
 */
function shape(value: unknown): unknown {
  if (typeof value === "string") {
    return [...value.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  }
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, shape(item)]),
    );
  }
  return typeof value;
}

describe("EN/ES parity (CONT-06)", () => {
  it.each([
    ["home", enHome, esHome],
    ["rates", enRates, esRates],
    ["engagement names", enShared.engagementNames, esShared.engagementNames],
    ["partner terms", enShared.partnerTerms, esShared.partnerTerms],
  ])("%s: same keys, lengths and placeholders", (_, en, es) => {
    expect(shape(es)).toEqual(shape(en));
  });

  it("keeps the values that are not copy (ids, groups, URLs)", () => {
    const pick = (rows: typeof enHome.engagements.rows) =>
      rows.map(({ id, group }) => ({ id, group }));
    expect(pick(esHome.engagements.rows)).toEqual(
      pick(enHome.engagements.rows),
    );
    expect(esHome.practices.items.map((item) => item.practice)).toEqual(
      enHome.practices.items.map((item) => item.practice),
    );
    expect(esHome.trackRecord.caseStudy.repoUrl).toBe(
      enHome.trackRecord.caseStudy.repoUrl,
    );
  });
});

describe("Spanish copy rules (ES-01 to ES-04)", () => {
  const allText = JSON.stringify([esHome, esRates, esShared]);

  it("addresses the reader as usted, never vosotros (ES-01)", () => {
    // Split on letters, not \b: \b treats "ñ" as a word break ("años").
    const words = new Set(allText.toLowerCase().split(/[^\p{L}]+/u));
    for (const word of ["vosotros", "vuestro", "vuestra", "os"]) {
      expect(words).not.toContain(word);
    }
  });

  it("names the Health Check as ES-03 says", () => {
    expect(esShared.engagementNames["health-check"]).toBe(
      "Diagnóstico de ingeniería con IA",
    );
  });

  it("introduces key terms with the English in brackets (ES-02)", () => {
    expect(allText).toContain("salvaguardas (guardrails)");
    expect(allText).toContain("desarrollo guiado por especificaciones (SDD)");
  });

  it("keeps the tool names in the title and description (ES-04)", () => {
    for (const tool of ["Claude Code", "Cursor", "Copilot"]) {
      expect(esHome.meta.description).toContain(tool);
    }
  });
});

describe("translation pipeline scope (ES-05)", () => {
  const root = path.join(__dirname, "../../../..");
  const read = (file: string) => readFileSync(path.join(root, file), "utf8");

  it("runs DeepL on opa.so only", () => {
    const rootScripts = JSON.parse(read("package.json")).scripts;
    expect(rootScripts.translate).toBe("pnpm --filter opa-so translate");
    const consultingScripts = JSON.parse(
      read("apps/consulting/package.json"),
    ).scripts;
    expect(consultingScripts.translate).toBeUndefined();
  });

  it("watches and commits opa.so's files only", () => {
    const workflow = read(".github/workflows/translate.yml");
    expect(workflow).not.toContain("apps/consulting");
    const paths = [...workflow.matchAll(/apps\/([\w-]+)\//g)].map((m) => m[1]);
    expect(new Set(paths)).toEqual(new Set(["opa-so"]));
  });
});
