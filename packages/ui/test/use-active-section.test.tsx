import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useActiveSection } from "../src/useActiveSection";

const tops: Record<string, number> = {};
const root = document.documentElement;

/** Sections whose tops sit at the given distance from the viewport top. */
function sections(positions: Record<string, number>) {
  Object.assign(tops, positions);
  for (const id of Object.keys(positions)) {
    const section = document.createElement("section");
    section.id = id;
    section.getBoundingClientRect = () => ({ top: tops[id] ?? 0 }) as DOMRect;
    document.body.append(section);
  }
}

function Probe({ ids }: { ids: readonly string[] }) {
  return <output>{useActiveSection(ids) ?? "none"}</output>;
}

afterEach(() => {
  document.querySelectorAll("body > section").forEach((s) => s.remove());
  vi.restoreAllMocks();
});

describe("useActiveSection", () => {
  it("is null in the server render", () => {
    expect(renderToString(<Probe ids={["a"]} />)).toContain("none");
  });

  it("follows the scroll, and picks the last section at the bottom", () => {
    vi.spyOn(root, "scrollHeight", "get").mockReturnValue(10_000);
    sections({ a: 400, b: 1200, c: 3000 });
    render(<Probe ids={["a", "b", "c"]} />);
    expect(screen.getByRole("status")).toHaveTextContent("none");

    Object.assign(tops, { a: -300, b: 60 });
    act(() => {
      fireEvent.scroll(window);
    });
    expect(screen.getByRole("status")).toHaveTextContent("b");

    vi.spyOn(root, "scrollHeight", "get").mockReturnValue(0);
    act(() => {
      fireEvent(window, new Event("resize"));
    });
    expect(screen.getByRole("status")).toHaveTextContent("c");
  });

  it("skips ids with no section on the page", () => {
    vi.spyOn(root, "scrollHeight", "get").mockReturnValue(10_000);
    sections({ a: 0 });
    render(<Probe ids={["a", "missing"]} />);
    expect(screen.getByRole("status")).toHaveTextContent("a");
  });
});
