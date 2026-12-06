// ESLint rule enforcing the workspace dependency rules (plan §1.1, ADR-0005):
//
//   apps/*     → packages/*   allowed, by package name only
//   packages/* → packages/*   only those listed in the rule's `allow` option
//   *.config.* → @opaso/config  always (shared tooling, never runtime code)
//   packages/* → apps/*       forbidden
//   app        ↔ other app    forbidden
//
// A relative import that leaves its own workspace is always an error: shared
// code is imported by its `@opaso/*` name, so the dependency is declared in
// package.json and visible to Turborepo's affected-only filter.
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dirname, "../..");
const WORKSPACE_KINDS = new Set(["apps", "packages"]);
const TOOLING_PACKAGE = "config";
const TOOLING_FILE = /\.config\.[cm]?[jt]s$/;

/**
 * The workspace a file belongs to, or null for files outside apps/ and
 * packages/ (root scripts and config).
 */
export function workspaceOf(filePath, repoRoot = REPO_ROOT) {
  const parts = path.relative(repoRoot, filePath).split(path.sep);
  if (parts.length < 2 || !WORKSPACE_KINDS.has(parts[0])) return null;
  return { kind: parts[0], name: parts[1] };
}

/** @type {import("eslint").Rule.RuleModule} */
export const workspaceBoundaries = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Enforce the dependency rules between apps and shared packages (ADR-0005).",
    },
    schema: [
      {
        type: "object",
        properties: {
          allow: { type: "array", items: { type: "string" } },
          repoRoot: { type: "string" },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      relative:
        "'{{source}}' reaches into {{target}}. Import shared code by its @opaso/* package name; apps never import each other (ADR-0005).",
      packageDependency:
        "Package '{{own}}' may not depend on '@opaso/{{target}}'. Allowed: {{allowed}} (plan §1.1, ADR-0005).",
      appAlias:
        "'{{source}}' is an app path alias. Packages must not import from apps (ADR-0005).",
    },
  },
  create(context) {
    const options = context.options[0] ?? {};
    const repoRoot = options.repoRoot ?? REPO_ROOT;
    const own = workspaceOf(context.filename, repoRoot);
    if (!own) return {};
    const allow = new Set(options.allow ?? []);

    function check(node, source) {
      if (typeof source !== "string") return;

      if (source.startsWith(".")) {
        const resolved = path.resolve(path.dirname(context.filename), source);
        const target = workspaceOf(resolved, repoRoot);
        if (target && (target.kind !== own.kind || target.name !== own.name)) {
          context.report({
            node,
            messageId: "relative",
            data: { source, target: `${target.kind}/${target.name}` },
          });
        }
        return;
      }

      if (own.kind !== "packages") return;

      if (source.startsWith("@/")) {
        context.report({ node, messageId: "appAlias", data: { source } });
        return;
      }

      if (source.startsWith("@opaso/")) {
        const target = source.split("/")[1];
        const tooling =
          target === TOOLING_PACKAGE &&
          TOOLING_FILE.test(path.basename(context.filename));
        if (target !== own.name && !allow.has(target) && !tooling) {
          context.report({
            node,
            messageId: "packageDependency",
            data: {
              own: own.name,
              target,
              allowed: allow.size ? [...allow].join(", ") : "none",
            },
          });
        }
      }
    }

    const fromSource = (node) => {
      if (node.source) check(node.source, node.source.value);
    };

    return {
      ImportDeclaration: fromSource,
      ExportNamedDeclaration: fromSource,
      ExportAllDeclaration: fromSource,
      ImportExpression(node) {
        if (node.source.type === "Literal")
          check(node.source, node.source.value);
      },
    };
  },
};
