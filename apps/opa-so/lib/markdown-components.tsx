import { markdownComponents } from "@opaso/ui/markdown";
import type { Components } from "react-markdown";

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
