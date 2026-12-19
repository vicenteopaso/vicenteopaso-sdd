import { render, screen, within } from "@testing-library/react";
import ReactMarkdown from "react-markdown";
import { describe, expect, it } from "vitest";

import {
  displayUrl,
  headerText,
  MarkdownArticle,
  markdownComponents,
  markdownRemarkPlugins,
  markdownSections,
} from "../src/markdown";

describe("markdownComponents", () => {
  it("renders core markdown elements with shared styling", () => {
    const markdown = [
      "## Heading Two",
      "",
      "### Heading Three",
      "",
      "#### Heading Four",
      "",
      "Regular paragraph text.",
      "",
      "- Item one",
      "- Item two",
      "",
      "1. First",
      "2. Second",
      "",
      "A [styled link](https://example.com) with **bold text** and `inline-code`.",
      "",
      "---",
    ].join("\n");

    const { container } = render(
      <ReactMarkdown components={markdownComponents}>{markdown}</ReactMarkdown>,
    );

    const h2 = screen.getByRole("heading", { level: 2, name: /Heading Two/i });
    expect(h2.tagName).toBe("H2");
    expect(h2).toHaveClass("border-t-2", "font-extrabold");

    const h3 = screen.getByRole("heading", {
      level: 3,
      name: /Heading Three/i,
    });
    expect(h3.tagName).toBe("H3");
    expect(h3).toHaveClass("text-lg", "font-bold");

    const h4 = screen.getByRole("heading", { level: 4, name: /Heading Four/i });
    expect(h4.tagName).toBe("H4");
    expect(h4).toHaveClass("font-mono", "uppercase");

    const paragraph = screen.getByText(/Regular paragraph text\./i);
    expect(paragraph.tagName).toBe("P");
    expect(paragraph).toHaveClass("text-[15px]");

    const unordered = container.querySelector("ul");
    expect(unordered).not.toBeNull();
    expect(unordered).toHaveClass("list-none");

    const ordered = container.querySelector("ol");
    expect(ordered).not.toBeNull();
    expect(ordered).toHaveClass("list-decimal");

    const link = screen.getByRole("link", { name: /styled link/i });
    expect(link).toHaveAttribute("href", "https://example.com");
    expect(link).toHaveClass("underline");

    const strong = screen.getByText(/bold text/i);
    expect(strong.tagName).toBe("STRONG");
    expect(strong).toHaveClass("font-bold");

    const code = screen.getByText("inline-code");
    expect(code.tagName).toBe("CODE");
    expect(code).toHaveClass("font-mono");

    const hr = container.querySelector("hr");
    expect(hr).not.toBeNull();
    expect(hr).toHaveClass("border-t-2", "border-[color:var(--v3-fg)]");
  });

  it("renders fenced code blocks with the dedicated pre/code styling", () => {
    const markdown = ["```ts", "const value = 42;", "```"].join("\n");

    const { container } = render(
      <ReactMarkdown components={markdownComponents}>{markdown}</ReactMarkdown>,
    );

    const pre = container.querySelector("pre");
    expect(pre).not.toBeNull();
    expect(pre).toHaveClass("overflow-x-auto");
    expect(pre).toHaveClass("bg-[color:var(--code-bg)]");
    // Scrolls sideways, so it takes keyboard focus (axe scrollable-region-focusable).
    expect(pre).toHaveAttribute("tabindex", "0");

    const code = pre?.querySelector("code");
    expect(code).not.toBeNull();
    expect(code).toHaveClass("bg-transparent");
    expect(code).not.toHaveClass("bg-[color:var(--code-bg)]");
  });
});

describe("markdownRemarkPlugins", () => {
  it("renders pipe tables as tables, as the cookie policy needs", () => {
    const markdown = [
      "| Name | Purpose |",
      "| ---- | ------- |",
      "| `opaso-theme` | Remembers your theme. |",
    ].join("\n");

    const { container } = render(
      <ReactMarkdown
        components={markdownComponents}
        remarkPlugins={markdownRemarkPlugins}
      >
        {markdown}
      </ReactMarkdown>,
    );

    const table = screen.getByRole("table");
    // Scrolls inside a focusable box named after its columns.
    const region = screen.getByRole("region", { name: "Name, Purpose" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toContainElement(table);
    expect(
      screen.getAllByRole("columnheader").map((th) => th.textContent),
    ).toEqual(["Name", "Purpose"]);
    expect(
      screen.getByRole("cell", { name: "opaso-theme" }),
    ).toBeInTheDocument();
    expect(table).toHaveClass("w-full");
    expect(container.textContent).not.toContain("| Name |");
  });
});

describe("headerText", () => {
  it("is empty without a node", () => {
    expect(headerText(undefined)).toBe("");
  });

  it("reads nested header text and ignores body cells", () => {
    expect(
      headerText({
        type: "element",
        tagName: "table",
        children: [
          {
            type: "element",
            tagName: "th",
            children: [
              {
                type: "element",
                tagName: "code",
                children: [{ type: "text", value: "a" }],
              },
              { type: "text" },
              { type: "element", tagName: "br" },
            ],
          },
          {
            type: "element",
            tagName: "td",
            children: [{ type: "text", value: "x" }],
          },
        ],
      }),
    ).toBe("a");
  });
});

describe("MarkdownArticle", () => {
  it("renders the title only, with inverted prose", () => {
    const { container } = render(
      <MarkdownArticle title="Cookie Policy">
        {"## Section\n\nBody."}
      </MarkdownArticle>,
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Cookie Policy" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Section" }),
    ).toBeInTheDocument();
    const article = container.querySelector("article");
    expect(article).toHaveClass("space-y-8");
    expect(container.querySelector(".prose")).toHaveClass("prose-invert");
    expect(container.querySelector("header p")).toBeNull();
  });

  it("shows the description and uses the plain prose", () => {
    const { container } = render(
      <MarkdownArticle
        title="Accessibility"
        description="How the site meets WCAG."
      >
        {"Body."}
      </MarkdownArticle>,
    );
    expect(screen.getByText("How the site meets WCAG.")).toBeInTheDocument();
    expect(container.querySelector(".prose")).not.toHaveClass("prose-invert");
  });

  it("passes a custom URL transform to the renderer", () => {
    render(
      <MarkdownArticle
        title="Found luggage"
        urlTransform={(url) => (url.startsWith("tel:") ? url : "")}
      >
        {"[Call](tel:+34600000000)"}
      </MarkdownArticle>,
    );
    expect(screen.getByRole("link", { name: "Call" })).toHaveAttribute(
      "href",
      "tel:+34600000000",
    );
  });
});

describe("displayUrl", () => {
  it("drops the scheme and a trailing slash from a bare URL", () => {
    expect(displayUrl("https://sentry.io/privacy/")).toBe("sentry.io/privacy");
    expect(displayUrl("http://opa.so/")).toBe("opa.so");
  });

  it("leaves descriptive text and non-text children alone", () => {
    expect(displayUrl("Privacy Policy")).toBe("Privacy Policy");
    expect(displayUrl("see https://opa.so/")).toBe("see https://opa.so/");
    const node = <em>x</em>;
    expect(displayUrl(node)).toBe(node);
  });

  it("renders autolinked URLs without the scheme but keeps the destination", () => {
    render(
      <ReactMarkdown
        components={markdownComponents}
        remarkPlugins={markdownRemarkPlugins}
      >
        {"Source: https://cal.com/privacy"}
      </ReactMarkdown>,
    );
    const link = screen.getByRole("link", { name: "cal.com/privacy" });
    expect(link).toHaveAttribute("href", "https://cal.com/privacy");
  });
});

describe("markdownSections", () => {
  it("lists the ## headings with unique ids and plain titles", () => {
    expect(
      markdownSections(
        [
          "## Información `básica`",
          "### Not a section",
          "```",
          "## inside a fence",
          "```",
          "## [Cookies](https://x.test) **used**",
          "## Información básica",
          "## ***",
          "## Closed heading ##",
          "## C#",
        ].join("\n"),
      ),
    ).toEqual([
      { id: "informacion-basica", title: "Información básica" },
      { id: "cookies-used", title: "Cookies used" },
      { id: "informacion-basica-2", title: "Información básica" },
      { id: "section", title: "" },
      { id: "closed-heading", title: "Closed heading" },
      { id: "c", title: "C#" },
    ]);
  });
});

describe("MarkdownArticle section index", () => {
  const long = "## One\n\na\n\n## Two\n\nb\n\n## Three\n\nc";

  it("lists three or more sections and gives each heading its id", () => {
    render(<MarkdownArticle title="Policy">{long}</MarkdownArticle>);
    // The sidebar (lg up) and the bottom bar (below lg) are both in the DOM;
    // the stylesheet shows one. The sidebar is the first.
    const [nav] = screen.getAllByRole("navigation", { name: "CONTENTS" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "#one",
      "#two",
      "#three",
    ]);
    expect(within(nav).getByText("§02")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Two" }),
    ).toHaveAttribute("id", "two");
  });

  it("marks the section being read", () => {
    render(<MarkdownArticle title="Policy">{long}</MarkdownArticle>);
    // jsdom has no layout, so the page counts as scrolled to the bottom:
    // the last section is the one being read.
    expect(screen.getByRole("link", { name: /Three/ })).toHaveAttribute(
      "aria-current",
      "location",
    );
    expect(screen.getByRole("link", { name: /One/ })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("adds the reading progress bar and the mobile section bar", () => {
    const { container } = render(
      <MarkdownArticle title="Policy">{long}</MarkdownArticle>,
    );
    expect(container.querySelector(".v3-progress")).toBeInTheDocument();
    expect(container.querySelector(".v3-sec-bar")).toBeInTheDocument();
  });

  it("leaves short pages without an index", () => {
    render(
      <MarkdownArticle title="Short">
        {"## One\n\na\n\n## Two\n\nb"}
      </MarkdownArticle>,
    );
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});
