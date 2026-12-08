import type { Components } from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * remark plugins for markdown content pages. GitHub-flavoured markdown turns
 * pipe tables (the cookie policy's cookie lists) into <table> elements;
 * without it they render as literal "| Name | ..." paragraphs.
 */
export const markdownRemarkPlugins = [remarkGfm];

/** The part of a hast node that headerText reads. */
interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  children?: HastNode[];
}

/** The text of a table's header cells, joined: "Name, Purpose, Values". */
export function headerText(node: HastNode | undefined): string {
  const headers: string[] = [];
  const text = (n: HastNode): string =>
    n.type === "text" ? (n.value ?? "") : (n.children ?? []).map(text).join("");
  const walk = (n: HastNode) => {
    if (n.type === "element" && n.tagName === "th") {
      headers.push(text(n).trim());
      return;
    }
    n.children?.forEach(walk);
  };
  if (node) walk(node);
  return headers.join(", ");
}

/**
 * Shared markdown component configuration for react-markdown.
 * Used across policy pages, technical documentation, and other markdown-rendered content.
 *
 * Provides consistent styling and accessibility for:
 * - Headings (h2, h3, h4)
 * - Paragraphs
 * - Lists (ul, ol)
 * - Links
 * - Code blocks
 * - Strong/bold text
 * - Horizontal rules
 */
// react-markdown passes its hast `node` to every component. It is pulled out
// of the rest props below so it is never spread onto DOM elements (where it
// rendered as node="[object Object]").
export const markdownComponents: Components = {
  h2: ({ node: _node, children, ...props }) => (
    <h2
      className="mt-8 mb-4 text-2xl font-semibold text-[color:var(--text-primary)]"
      {...props}
    >
      {children}
    </h2>
  ),
  h3: ({ node: _node, children, ...props }) => (
    <h3
      className="mt-6 mb-3 text-xl font-semibold text-[color:var(--text-primary)]"
      {...props}
    >
      {children}
    </h3>
  ),
  h4: ({ node: _node, children, ...props }) => (
    <h4
      className="mt-4 mb-2 text-lg font-semibold text-[color:var(--text-primary)]"
      {...props}
    >
      {children}
    </h4>
  ),
  p: ({ node: _node, children, ...props }) => (
    <p
      className="mb-4 break-words text-sm leading-relaxed text-[color:var(--text-primary)]"
      {...props}
    >
      {children}
    </p>
  ),
  ul: ({ node: _node, children, ...props }) => (
    <ul
      className="mb-4 space-y-1.5 pl-0 list-none text-sm text-[color:var(--text-primary)]"
      {...props}
    >
      {children}
    </ul>
  ),
  li: ({ node: _node, children, ...props }) => (
    <li className="flex gap-2 items-baseline" {...props}>
      <span
        aria-hidden="true"
        className="font-mono text-[color:var(--v3-accent-text)] shrink-0"
      >
        →
      </span>
      <div className="min-w-0 break-words">{children}</div>
    </li>
  ),
  ol: ({ node: _node, children, ...props }) => (
    <ol
      className="list-decimal marker:text-[color:var(--secondary)] mb-4 space-y-2 pl-5 text-sm text-[color:var(--text-primary)]"
      {...props}
    >
      {children}
    </ol>
  ),
  hr: () => (
    <hr className="my-8 border-t border-[color:var(--border-subtle)]" />
  ),
  a: ({ node: _node, children, ...props }) => (
    <a
      className="font-medium text-[color:var(--v3-accent-text)] underline underline-offset-4 hover:opacity-80"
      {...props}
    >
      {children}
    </a>
  ),
  strong: ({ node: _node, children, ...props }) => (
    <strong
      className="font-semibold text-[color:var(--text-primary)]"
      {...props}
    >
      {children}
    </strong>
  ),
  // Tables (GFM). On a narrow screen the table scrolls sideways inside its
  // own box, which is focusable (so keyboard users can scroll it) and named
  // after its column headers (so screen readers can tell boxes apart).
  table: ({ node, children, ...props }) => (
    <div
      role="region"
      aria-label={headerText(node)}
      // A scrollable region must be focusable to scroll by keyboard (WCAG 2.1.1).
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="mb-6 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--v3-accent)]"
    >
      <table
        className="w-full min-w-[30rem] border-collapse text-left text-sm text-[color:var(--text-primary)]"
        {...props}
      >
        {children}
      </table>
    </div>
  ),
  th: ({ node: _node, children, ...props }) => (
    <th
      className="border-b-2 border-[color:var(--v3-rule)] px-2 py-2 align-bottom font-semibold break-words text-[color:var(--text-primary)]"
      {...props}
    >
      {children}
    </th>
  ),
  td: ({ node: _node, children, ...props }) => (
    <td
      className="border-b border-[color:var(--v3-rule)] px-2 py-2 align-top break-words text-[color:var(--text-primary)] [&_code]:whitespace-nowrap"
      {...props}
    >
      {children}
    </td>
  ),
  pre: ({ node: _node, children, ...props }) => (
    <pre
      className="mb-4 overflow-x-auto rounded-md border border-[color:var(--v3-rule)] bg-[color:var(--code-bg)] p-4 text-[color:var(--code-text)] shadow-none"
      {...props}
    >
      {children}
    </pre>
  ),
  code: ({ node: _node, children, className, ...props }) =>
    className ? (
      <code
        className="bg-transparent p-0 font-mono text-[0.8rem] text-[color:var(--code-text)]"
        {...props}
      >
        {children}
      </code>
    ) : (
      <code
        className="rounded-sm bg-[color:var(--code-bg)] px-1 py-0.5 font-mono text-xs text-[color:var(--code-text)]"
        {...props}
      >
        {children}
      </code>
    ),
};

/**
 * Variant for Home (root /) page sections: maps h3 to h2 with smaller styling
 */
export const aboutPageComponents: Components = {
  ...markdownComponents,
  // Tighten top spacing for section headings within Home page cards
  h2: ({ node: _node, ...props }) => (
    // eslint-disable-next-line jsx-a11y/heading-has-content
    <h2
      className="mb-4 text-2xl font-semibold text-[color:var(--text-primary)]"
      {...props}
    />
  ),
  h3: ({ node: _node, ...props }) => (
    // eslint-disable-next-line jsx-a11y/heading-has-content
    <h2
      className="text-xl font-semibold text-[color:var(--text-primary)]"
      {...props}
    />
  ),
  ul: ({ node: _node, ...props }) => (
    <ul
      className="space-y-1.5 pl-0 list-none text-sm text-[color:var(--text-primary)]"
      {...props}
    />
  ),
  li: ({ node: _node, children, ...props }) => (
    <li className="flex gap-2 items-baseline" {...props}>
      <span
        className="font-mono text-[color:var(--v3-accent-text)] shrink-0"
        aria-hidden="true"
      >
        →
      </span>
      <div className="min-w-0 break-words">{children}</div>
    </li>
  ),
  ol: ({ node: _node, ...props }) => (
    <ol
      className="list-decimal marker:text-[color:var(--secondary)] space-y-3 pl-5 text-sm text-[color:var(--text-primary)]"
      {...props}
    />
  ),
};

/**
 * Variant for Home (root /) intro section: larger typography without card styling
 */
export const introComponents: Components = {
  p: ({ node: _node, ...props }) => (
    <p
      className="break-words text-base sm:text-lg leading-relaxed text-[color:var(--text-primary)]"
      {...props}
    />
  ),
  ul: ({ node: _node, ...props }) => (
    <ul
      className="space-y-2 pl-0 list-none text-base sm:text-lg leading-relaxed text-[color:var(--text-primary)]"
      {...props}
    />
  ),
  li: ({ node: _node, children, ...props }) => (
    <li className="flex gap-2 items-baseline" {...props}>
      <span
        className="font-mono text-[color:var(--v3-accent-text)] shrink-0"
        aria-hidden="true"
      >
        →
      </span>
      <div className="min-w-0 break-words">{children}</div>
    </li>
  ),
  ol: ({ node: _node, ...props }) => (
    <ol
      className="list-decimal marker:text-[color:var(--secondary)] space-y-2 pl-5 text-base sm:text-lg leading-relaxed text-[color:var(--text-primary)]"
      {...props}
    />
  ),
};
