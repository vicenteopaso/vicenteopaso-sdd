// ESLint rule: no colour literals outside packages/tokens (spec PAGE-05,
// ADR-0007). Colours come from the token custom properties (CSS) or the
// constants @opaso/tokens exports (themeColor, the manifest, OG images), so
// both apps change palette in one place. ESLint does not read CSS; the CSS
// side is checked by test/colour-literals.test.mjs with the same pattern.
import { workspaceOf } from "./eslint-boundaries.mjs";

/**
 * A hex colour (#rgb, #rgba, #rrggbb, #rrggbbaa) or an rgb()/rgba()/hsl()/
 * hsla() call. The lookarounds skip HTML entities (`&#123;`) and hex-like
 * fragments inside longer words, ids and anchors.
 */
export const COLOUR_LITERAL =
  /(?<![\w&#-])#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})(?![\w-])|\b(?:rgba?|hsla?)\(/i;

/** The workspace allowed to hold colour values. */
const TOKENS = { kind: "packages", name: "tokens" };

/** @type {import("eslint").Rule.RuleModule} */
export const noColourLiterals = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Forbid hex, rgb() and hsl() colour literals outside packages/tokens (ADR-0007).",
    },
    schema: [
      {
        type: "object",
        properties: { repoRoot: { type: "string" } },
        additionalProperties: false,
      },
    ],
    messages: {
      colourLiteral:
        "Colour literal '{{match}}'. Use a token: a CSS custom property from @opaso/tokens/tokens.css, or a constant exported by @opaso/tokens (ADR-0007).",
    },
  },
  create(context) {
    const options = context.options[0] ?? {};
    const own = workspaceOf(context.filename, options.repoRoot);
    if (own && own.kind === TOKENS.kind && own.name === TOKENS.name) return {};

    function check(node, text) {
      if (typeof text !== "string") return;
      const match = COLOUR_LITERAL.exec(text);
      if (match) {
        context.report({
          node,
          messageId: "colourLiteral",
          data: { match: match[0] },
        });
      }
    }

    return {
      Literal(node) {
        check(node, node.value);
      },
      TemplateElement(node) {
        check(node, node.value.cooked);
      },
      JSXText(node) {
        check(node, node.value);
      },
    };
  },
};
