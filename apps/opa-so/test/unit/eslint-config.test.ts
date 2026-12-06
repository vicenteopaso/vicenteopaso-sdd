import { ESLint, type Linter } from "eslint";
import { resolve } from "path";
import { beforeAll, describe, expect, it } from "vitest";

// Checks the config ESLint actually applies to each kind of file in this
// app: the shared base (packages/config/eslint.mjs) plus opa.so's own
// exceptions (eslint.config.mjs). Guardrail rationale:
// docs/FORBIDDEN_PATTERNS.md and docs/AI_GUARDRAILS.md.

const appDir = resolve(__dirname, "../..");
const eslint = new ESLint({ cwd: appDir });

type RuleEntry = Linter.RuleEntry | undefined;

async function rulesFor(file: string): Promise<Record<string, RuleEntry>> {
  const config = (await eslint.calculateConfigForFile(file)) as Linter.Config;
  return (config.rules ?? {}) as Record<string, RuleEntry>;
}

/** Severity of a rule entry, normalised to "off" | "warn" | "error". */
function severity(entry: RuleEntry): string {
  const level = Array.isArray(entry) ? entry[0] : entry;
  return (
    ({ 0: "off", 1: "warn", 2: "error" } as Record<string, string>)[
      String(level)
    ] ?? String(level ?? "off")
  );
}

describe("eslint.config.mjs (resolved per file)", () => {
  let component: Record<string, RuleEntry>;

  beforeAll(async () => {
    component = await rulesFor("app/components/Example.tsx");
  });

  it("ignores build output, dependencies and caches", async () => {
    for (const file of [
      ".next/server/x.js",
      "node_modules/x/index.js",
      ".turbo/x.js",
      "coverage/x.js",
    ]) {
      expect(await eslint.isPathIgnored(file)).toBe(true);
    }
    expect(await eslint.isPathIgnored("lib/seo.ts")).toBe(false);
  });

  it("enforces the TypeScript guardrails", () => {
    expect(severity(component["@typescript-eslint/no-explicit-any"])).toBe(
      "error",
    );
    expect(
      severity(component["@typescript-eslint/consistent-type-imports"]),
    ).toBe("error");
    expect(severity(component["@typescript-eslint/no-misused-promises"])).toBe(
      "error",
    );
    expect(severity(component["no-restricted-syntax"])).toBe("error");
  });

  it("bans console and direct document/window access in components", () => {
    expect(severity(component["no-console"])).toBe("error");
    const globals = component["no-restricted-globals"] as unknown[];
    expect(severity(globals as RuleEntry)).toBe("error");
    expect(globals).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: "document" }),
        expect.objectContaining({ name: "window" }),
      ]),
    );
  });

  it("enforces import sorting and the security plugin", () => {
    expect(severity(component["simple-import-sort/imports"])).toBe("error");
    expect(severity(component["simple-import-sort/exports"])).toBe("error");
    expect(severity(component["security/detect-unsafe-regex"])).toBe("error");
    expect(severity(component["security/detect-child-process"])).toBe("warn");
  });

  it("enforces the workspace dependency rules (ADR-0005)", () => {
    expect(severity(component["opaso/workspace-boundaries"])).toBe("error");
  });

  it("relaxes console and Node.js API rules for scripts and config files", async () => {
    for (const file of ["scripts/translate.mjs", "next.config.mjs"]) {
      const rules = await rulesFor(file);
      expect(severity(rules["no-console"])).toBe("off");
      expect(severity(rules["security/detect-child-process"])).toBe("off");
      expect(severity(rules["security/detect-unsafe-regex"])).toBe("off");
      expect(severity(rules["no-restricted-globals"])).toBe("off");
    }
  });

  it("relaxes guardrails for tests", async () => {
    const rules = await rulesFor("test/unit/example.test.ts");
    expect(severity(rules["no-console"])).toBe("off");
    expect(severity(rules["no-restricted-globals"])).toBe("off");
    expect(severity(rules["@typescript-eslint/no-explicit-any"])).toBe("off");
    expect(severity(rules["no-restricted-syntax"])).toBe("off");
  });

  it("lets API routes log errors, and only errors", async () => {
    const rules = await rulesFor("app/api/example/route.ts");
    expect(rules["no-console"]).toEqual([2, { allow: ["error"] }]);
  });

  it("lets the logging and instrumentation files use console", async () => {
    for (const file of [
      "lib/error-logging.ts",
      "instrumentation.ts",
      "instrumentation-client.ts",
      "sentry.server.config.ts",
    ]) {
      expect(severity((await rulesFor(file))["no-console"])).toBe("off");
    }
  });

  it("lets the listed components use window and document", async () => {
    const rules = await rulesFor("app/components/GlobalErrorHandler.tsx");
    expect(severity(rules["no-restricted-globals"])).toBe("off");
  });

  it("allows triple-slash references in next-env.d.ts", async () => {
    const rules = await rulesFor("next-env.d.ts");
    expect(severity(rules["@typescript-eslint/triple-slash-reference"])).toBe(
      "off",
    );
  });

  it("ends with eslint-config-prettier, so formatting rules stay off", () => {
    // eslint-config-prettier turns these off; a later config re-enabling
    // them would fight Prettier.
    expect(severity(component["no-extra-semi"])).toBe("off");
    expect(severity(component["@typescript-eslint/indent"])).toBe("off");
  });
});
