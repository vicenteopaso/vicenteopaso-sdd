# Sticky contents and back to top

How a reader keeps their place on a long page. One set of parts in `@opaso/ui`, used by both sites. Motion is one soft ease (`cubic-bezier(0.2, 0, 0, 1)`, 160 to 280ms), and the global `prefers-reduced-motion` rule turns it off. The rail opens after a 160ms pause, so brushing the edge does not cover text.

**Files**: `packages/ui/src/{SectionIndex,StickyContents,ReadingProgress,BackToTop,ContentsIndex}.tsx`, `packages/ui/src/{useScroll,useActiveSection,scrollToTop}.ts`, styles in `packages/ui/src/styles/base.css`

## Parts

| Part              | Where                                                    | What it does                                                                                                                                                                          |
| ----------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SectionIndex`    | Beside text pages with 3+ `##` sections, lg+             | Sticky list of `§NN` titles. The section being read has the accent rule and a ruler tick reaching out of it.                                                                          |
| `ReadingProgress` | Top edge of every page 2+ screens tall, via `SiteHeader` | 3px bar filling with the scroll. Decorative (`aria-hidden`).                                                                                                                          |
| `SectionBar`      | Below lg, same pages and the contents pages              | Bar fixed to the bottom: current `§NN` and title, opens the full list upward. Carries its own back-to-top button.                                                                     |
| `SectionRail`     | lg+, pages with an inline `ContentsIndex`                | The sidebar's own list folded down to its rule and ticks at the right edge; hover or focus unfolds the same rows (left-aligned `§NN`, title, accent rule and tick on the active one). |
| `BackToTop`       | Every page, via `SiteFooter`                             | 44px square button, bottom right, after 1.5 screens of scroll on a page 3+ screens tall. Hidden below lg where the page has a `SectionBar`.                                           |

## When each shows

- Text pages (privacy, cookies, accessibility, governance): the sidebar is the index. Below lg the bar appears once the first section is being read.
- Pages with an inline contents list (home, CV, consulting landing): `ContentsIndex` watches its own list (`id`, default `contents`). Once it has scrolled up under the sticky header, the rail (lg+) or the bar (below lg) takes over. Never two indexes in view at once.
- Pages with sections but no inline list render `PageContents` directly, naming the element to follow: consulting.opa.so's landing page (its own hand-built list, `landing-contents`) and due-diligence page (the hero heading). `ContentsIndex` uses the same component for its list.
- `useElementPassed` ignores an element with no layout, so server renders and jsdom never count as "scrolled away".

## Accessibility

- Every index is a `nav` named `CONTENTS`/`CONTENIDO` (or the list's own title); the one not shown at a breakpoint is `display: none`, so only one is exposed.
- The active section carries `aria-current="location"`.
- The bar's toggle is a button with `aria-expanded`/`aria-controls`; Escape closes the list. Tap targets are at least 44px.
- Back to top scrolls smoothly, or jumps under reduced motion, and moves focus to the page `h1` so keyboard and screen-reader users are not left at the bottom.

## Testing

`packages/ui/test/sticky-contents.test.tsx`, plus the section index cases in `packages/ui/test/markdown.test.tsx`.
