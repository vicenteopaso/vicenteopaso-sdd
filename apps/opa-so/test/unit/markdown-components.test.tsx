import { markdownComponents, markdownRemarkPlugins } from "@opaso/ui/markdown";
import { render, screen } from "@testing-library/react";
import ReactMarkdown from "react-markdown";
import { describe, expect, it } from "vitest";

import {
  aboutPageComponents,
  introComponents,
} from "../../lib/markdown-components";

describe("aboutPageComponents", () => {
  it("maps markdown h3 to an h2 element with about-page styling", () => {
    const markdown = [
      "### About Section",
      "",
      "Some content.",
      "",
      "- Bullet",
      "",
      "1. First",
    ].join("\n");

    const { container } = render(
      <ReactMarkdown components={aboutPageComponents}>
        {markdown}
      </ReactMarkdown>,
    );

    const heading = screen.getByRole("heading", { name: /About Section/i });
    expect(heading.tagName).toBe("H2");
    expect(heading).toHaveClass("text-xl");

    const unordered = container.querySelector("ul");
    expect(unordered).not.toBeNull();
    expect(unordered).toHaveClass("space-y-1.5");

    const ordered = container.querySelector("ol");
    expect(ordered).not.toBeNull();
    expect(ordered).toHaveClass("space-y-3");
  });

  it("keeps markdown h2 elements as h2 with about-page heading styling", () => {
    render(
      <ReactMarkdown components={aboutPageComponents}>
        {"## Primary About Heading"}
      </ReactMarkdown>,
    );

    const heading = screen.getByRole("heading", {
      level: 2,
      name: /Primary About Heading/i,
    });
    expect(heading.tagName).toBe("H2");
    expect(heading).toHaveClass("text-2xl");
  });
});

describe("introComponents", () => {
  it("uses larger typography for intro paragraphs and lists", () => {
    const markdown = [
      "Intro paragraph.",
      "",
      "- Item A",
      "- Item B",
      "",
      "1. First",
      "2. Second",
    ].join("\n");

    const { container } = render(
      <ReactMarkdown components={introComponents}>{markdown}</ReactMarkdown>,
    );

    const paragraph = screen.getByText(/Intro paragraph\./i);
    expect(paragraph.tagName).toBe("P");
    expect(paragraph).toHaveClass("text-base");

    const unordered = container.querySelector("ul");
    expect(unordered).not.toBeNull();
    expect(unordered).toHaveClass("text-base");

    const ordered = container.querySelector("ol");
    expect(ordered).not.toBeNull();
    expect(ordered).toHaveClass("text-base");
  });

  it.each([
    ["markdownComponents", markdownComponents],
    ["aboutPageComponents", aboutPageComponents],
    ["introComponents", introComponents],
  ])(
    "%s never leaks react-markdown's node prop into the DOM",
    (_name, components) => {
      const markdown = [
        "## H2",
        "### H3",
        "#### H4",
        "Text with **bold**, `code` and a [link](https://example.com).",
        "- item",
        "1. step",
        "```",
        "block",
        "```",
        "---",
      ].join("\n\n");

      const { container } = render(
        <ReactMarkdown components={components}>{markdown}</ReactMarkdown>,
      );

      expect(container.querySelectorAll("[node]")).toHaveLength(0);
    },
  );
});

describe("legal pages through the shared renderer", () => {
  it("renders every table in the cookie policy, in both languages", async () => {
    const { loadContentPage } = await import("../../lib/content");
    for (const locale of ["en", "es"] as const) {
      const { content } = loadContentPage(locale, "cookie-policy");
      const { container, unmount } = render(
        <ReactMarkdown
          components={markdownComponents}
          remarkPlugins={markdownRemarkPlugins}
        >
          {content}
        </ReactMarkdown>,
      );
      expect(container.querySelectorAll("table").length).toBeGreaterThanOrEqual(
        2,
      );
      expect(container.textContent).not.toMatch(/\|\s*-{3,}/);
      unmount();
    }
  });
});
