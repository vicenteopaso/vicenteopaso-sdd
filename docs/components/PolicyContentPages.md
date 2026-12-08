# Policy Content Pages

## Overview

The Privacy Policy, Cookie Policy, Accessibility statement and Technical Governance page are standalone pages (e.g., `/[lang]/cookie-policy`), linked from each site's footer. Their markdown lives once, in `packages/legal` (`@opaso/legal`, EN and ES), and **each site serves them on its own domain** (OPA-05):

- opa.so: `https://opa.so/{locale}/cookie-policy`.
- consulting.opa.so: `https://consulting.opa.so/{locale}/cookie-policy`. Its pages name opa.so's copy as canonical, so search engines index one of the two.

Both sites render the pages through one component, `MarkdownArticle` from `@opaso/ui/markdown`, so they share layout, spacing and type. consulting.opa.so adds what opa.so's globals give it for free: the typography plugin and an `@source` for the shared file (`apps/consulting/styles/globals.css`), opa.so's base element styles and its `p-8` page frame scoped to `.c-legal` (`apps/consulting/styles/legal.css`), and DM Sans for headings, loaded from the font files in `packages/ui/src/fonts` that opa.so also uses.

A change to the markdown marks both apps affected, so both redeploy. Links inside the markdown are root-relative only between the four legal pages (both sites serve them); any other link is absolute. `packages/legal/test/legal.test.ts` enforces that.

Tables use GitHub-flavoured markdown (`remark-gfm`). On both sites a table narrower than its content scrolls sideways inside a focusable box named after its column headers.

The Spanish files are DeepL-translated by `apps/opa-so/scripts/translate.mjs`, which covers `packages/legal/content` alongside opa.so's own content.

## Related Files

- Content and loader: `packages/legal/content/{en,es}/*.md`, `packages/legal/src/index.ts`
- Renderer: `packages/ui/src/markdown.tsx`
- opa.so: `apps/opa-so/app/[lang]/cookie-policy/page.tsx` (and the other three), footer `apps/opa-so/app/components/BrutalistFooter.tsx`
- consulting.opa.so: `apps/consulting/app/[lang]/cookie-policy/page.tsx` (and the other three), `apps/consulting/app/components/legal/LegalPage.tsx`, `apps/consulting/styles/legal.css`, footer `apps/consulting/app/components/ConsultingFooter.tsx`
- Content API (opa.so): `apps/opa-so/app/api/content/[[...parts]]/route.ts`

## Testing

- opa.so: `apps/opa-so/test/e2e/policies-and-a11y.spec.ts`, `apps/opa-so/test/unit/markdown-components.test.tsx`
- consulting.opa.so: `apps/consulting/test/unit/legal.test.tsx`, `apps/consulting/test/a11y/axe.spec.ts`
- Renderer: `packages/ui/test/markdown.test.tsx`
- Content: `packages/legal/test/legal.test.ts`

## See Also

- [BrutalistFooter](./BrutalistFooter.md)
