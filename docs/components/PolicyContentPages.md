# Policy Content Pages

## Overview

The Privacy Policy, Cookie Policy, Accessibility statement and Technical Governance page are standalone pages (e.g., `/[lang]/cookie-policy`), linked from each site's footer. Their markdown lives once, in `packages/legal` (`@opaso/legal`, EN and ES), and **each site serves them on its own domain** (OPA-05):

- opa.so: `https://opa.so/{locale}/cookie-policy`.
- consulting.opa.so: `https://consulting.opa.so/{locale}/cookie-policy`. Its pages name opa.so's copy as canonical, so search engines index one of the two.

Both sites render the pages through one component, `MarkdownArticle` from `@opaso/ui/markdown`, so they share layout, spacing and type. consulting.opa.so adds the typography plugin and an `@source` for the shared file (`apps/consulting/styles/globals.css`) and opa.so's `p-8` page frame scoped to `.c-legal` (`apps/consulting/styles/legal.css`). The type is the v3 system: Inter 800 headings with a 2px rule above each section, 15px body text on a 46rem measure, mono table headers. Pages with three or more `##` sections also get a sticky section index beside the text from the `lg` breakpoint up (`SectionIndex` in `@opaso/ui`; the active section is marked, as in the nav). Narrower screens get a bar fixed to the bottom instead, and every long page has a reading-progress bar and a back-to-top button; see [Sticky contents and back to top](./StickyContents.md).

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
