import { execFileSync } from "node:child_process";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { API_FILE_LIMIT, hasCodeChanges } from "../ci/changes.mjs";

describe("hasCodeChanges", () => {
  it("is false when only documentation changed", () => {
    expect(
      hasCodeChanges([
        "docs/ARCHITECTURE.md",
        "docs/adr/0005-monorepo.md",
        "README.md",
        "CHANGELOG.md",
        "apps/opa-so/README.md",
        "packages/ui/CHANGELOG.md",
        ".github/PULL_REQUEST_TEMPLATE.md",
        ".github/ISSUE_TEMPLATE/bug.yml",
        "LICENSE",
      ]),
    ).toBe(false);
  });

  it("counts the answers in the KU Cards ledger as documentation", () => {
    expect(
      hasCodeChanges(["docs/ARCHITECTURE.md", "known-unknowns/1-x.md"]),
    ).toBe(false);
  });

  it("is true when site content changed, even though it is markdown", () => {
    expect(hasCodeChanges(["apps/opa-so/content/en/about.md"])).toBe(true);
  });

  it("is true for code, config, workflows and the lockfile", () => {
    for (const file of [
      "apps/opa-so/lib/seo.ts",
      "packages/config/eslint.mjs",
      ".github/workflows/ci.yml",
      "pnpm-lock.yaml",
      "turbo.json",
      "docs-site/index.ts",
      "known-unknowns/report.mjs",
    ]) {
      expect(hasCodeChanges(["docs/README.md", file]), file).toBe(true);
    }
  });

  it("fails closed on an empty or truncated file list", () => {
    expect(hasCodeChanges([])).toBe(true);
    expect(hasCodeChanges(["", "  "])).toBe(true);
    expect(hasCodeChanges(Array(API_FILE_LIMIT).fill("docs/a.md"))).toBe(true);
  });

  it("prints a $GITHUB_OUTPUT line when run as a script", () => {
    const script = path.resolve(import.meta.dirname, "../ci/changes.mjs");
    const run = (input) =>
      execFileSync(process.execPath, [script], {
        input,
        encoding: "utf-8",
        stdio: ["pipe", "pipe", "ignore"],
      });
    expect(run("docs/a.md\nREADME.md\n")).toBe("code=false\n");
    expect(run("docs/a.md\napps/opa-so/app/page.tsx\n")).toBe("code=true\n");
  });
});
