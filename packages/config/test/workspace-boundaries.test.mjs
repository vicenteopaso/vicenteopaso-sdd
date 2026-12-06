import path from "node:path";

import { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { workspaceBoundaries, workspaceOf } from "../eslint-boundaries.mjs";

// A fake repository root, so the test never depends on real files.
const root = path.resolve("/repo");
const file = (...parts) => path.join(root, ...parts);

function lint(filename, code, allow = []) {
  const linter = new Linter({ cwd: root });
  return linter.verify(
    code,
    [
      {
        files: ["**/*.{js,mjs}"],
        plugins: {
          opaso: { rules: { "workspace-boundaries": workspaceBoundaries } },
        },
        rules: {
          "opaso/workspace-boundaries": ["error", { allow, repoRoot: root }],
        },
      },
    ],
    filename,
  );
}

const messages = (results) => results.map((r) => r.messageId);

describe("workspaceOf", () => {
  it("names the app or package a file belongs to", () => {
    expect(workspaceOf(file("apps", "opa-so", "lib", "x.ts"), root)).toEqual({
      kind: "apps",
      name: "opa-so",
    });
    expect(workspaceOf(file("packages", "ui", "src", "x.ts"), root)).toEqual({
      kind: "packages",
      name: "ui",
    });
  });

  it("returns null for root files", () => {
    expect(workspaceOf(file("scripts", "x.mjs"), root)).toBeNull();
    expect(workspaceOf(file("package.json"), root)).toBeNull();
  });
});

describe("opaso/workspace-boundaries", () => {
  const appFile = file("apps", "opa-so", "lib", "x.mjs");
  const pkgFile = file("packages", "ui", "src", "x.mjs");

  it("lets an app import its own files and any shared package by name", () => {
    expect(
      lint(
        appFile,
        `import a from "./y.mjs";
         import b from "../app/z.mjs";
         import c from "@opaso/ui";
         import d from "@opaso/tokens/css";
         import e from "next/link";`,
      ),
    ).toEqual([]);
  });

  it("forbids an app importing another app", () => {
    expect(
      messages(lint(appFile, `import x from "../../consulting/lib/y.mjs";`)),
    ).toEqual(["relative"]);
  });

  it("forbids reaching a package by relative path instead of its name", () => {
    expect(
      messages(
        lint(appFile, `import x from "../../../packages/ui/src/y.mjs";`),
      ),
    ).toEqual(["relative"]);
  });

  it("forbids a package importing an app, by path or by app alias", () => {
    expect(
      messages(
        lint(
          pkgFile,
          `import x from "../../../apps/opa-so/lib/y.mjs";
           import y from "@/lib/y";`,
          ["tokens"],
        ),
      ),
    ).toEqual(["relative", "appAlias"]);
  });

  it("lets a package import only the packages it is allowed", () => {
    expect(
      messages(
        lint(
          pkgFile,
          `import a from "@opaso/tokens";
           import b from "@opaso/ui/button";
           import c from "@opaso/identity";`,
          ["tokens"],
        ),
      ),
    ).toEqual(["packageDependency"]);
  });

  it("lets a package's config files, and only those, use @opaso/config", () => {
    const toolingImport = `import { baseConfig } from "@opaso/config/eslint";`;
    expect(
      lint(file("packages", "tokens", "eslint.config.mjs"), toolingImport),
    ).toEqual([]);
    expect(
      lint(file("packages", "tokens", "vitest.config.mjs"), toolingImport),
    ).toEqual([]);
    expect(messages(lint(pkgFile, toolingImport))).toEqual([
      "packageDependency",
    ]);
  });

  it("checks re-exports and dynamic imports too", () => {
    expect(
      messages(
        lint(
          appFile,
          `export { x } from "../../consulting/x.mjs";
           export * from "../../consulting/y.mjs";
           const z = import("../../consulting/z.mjs");`,
        ),
      ),
    ).toEqual(["relative", "relative", "relative"]);
  });

  it("ignores root files", () => {
    expect(
      lint(file("scripts", "x.mjs"), `import x from "../apps/opa-so/y.mjs";`),
    ).toEqual([]);
  });
});
