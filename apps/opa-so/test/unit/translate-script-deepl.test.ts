// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";

import * as deepl from "deepl-node";
import { describe, expect, it } from "vitest";

// scripts/translate.mjs only runs in the translate workflow, so PR checks never
// load it. deepl-node 2 removed `Translator`, which broke the script silently.
// This test keeps the class the script instantiates in step with the package.
describe("scripts/translate.mjs DeepL client", () => {
  const script = readFileSync(
    path.join(process.cwd(), "scripts/translate.mjs"),
    "utf8",
  );
  const constructed = [...script.matchAll(/new deepl\.(\w+)\(/g)].map(
    (m) => m[1],
  );

  it("constructs at least one deepl-node class", () => {
    expect(constructed.length).toBeGreaterThan(0);
  });

  it.each(constructed)("deepl-node exports %s as a class", (name) => {
    expect(typeof (deepl as Record<string, unknown>)[name]).toBe("function");
  });
});
