import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ContentsIndex, SiteFooter } from "../src";
import { BackToTop } from "../src/BackToTop";
import { LocaleProvider } from "../src/LocaleProvider";
import { PageContents } from "../src/PageContents";
import { ReadingProgress } from "../src/ReadingProgress";
import { scrollToTop } from "../src/scrollToTop";
import { SiteHeader } from "../src/SiteHeader";
import { SectionBar, SectionRail } from "../src/StickyContents";
import {
  useElementPassed,
  useFooterOverlap,
  useLongPage,
  useScrolledPast,
  useScrollProgress,
} from "../src/useScroll";

vi.mock("next/navigation", () => ({
  useParams: () => ({}),
  usePathname: () => null,
  useRouter: () => ({ push: vi.fn() }),
}));

const root = document.documentElement;
const tops: Record<string, number> = {};

/** Pretends the page is `height` tall and scrolled to `y`, in a 1000px window. */
function page(height: number, y: number) {
  vi.spyOn(root, "scrollHeight", "get").mockReturnValue(height);
  vi.spyOn(window, "innerHeight", "get").mockReturnValue(1000);
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  act(() => {
    fireEvent.scroll(window);
  });
}

/** Sections whose tops and bottoms sit at the given distances from the viewport top. */
function sections(positions: Record<string, number>) {
  Object.assign(tops, positions);
  for (const id of Object.keys(positions)) {
    const section = document.createElement("section");
    section.id = id;
    section.getBoundingClientRect = () =>
      ({
        top: tops[id] ?? 0,
        bottom: (tops[id] ?? 0) + 100,
        height: 100,
      }) as DOMRect;
    document.body.append(section);
  }
}

const links = [
  { id: "a", title: "Alpha" },
  { id: "b", title: "Beta" },
  { id: "c", title: "Gamma" },
];

beforeEach(() => {
  page(10_000, 0);
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (query: string) => ({
      matches: query.includes("reduce") && reduced,
    }),
  });
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});

let reduced = false;

afterEach(() => {
  document
    .querySelectorAll("body > section, body > h1")
    .forEach((e) => e.remove());
  vi.restoreAllMocks();
  reduced = false;
});

function Probe({ read }: { read: () => unknown }) {
  return <output>{String(read())}</output>;
}

describe("scroll hooks", () => {
  it("are inert in the server render", () => {
    expect(renderToString(<Probe read={useScrollProgress} />)).toContain("0");
    expect(renderToString(<Probe read={() => useLongPage(2)} />)).toContain(
      "false",
    );
    expect(renderToString(<Probe read={() => useScrolledPast(1)} />)).toContain(
      "false",
    );
    expect(
      renderToString(<Probe read={() => useElementPassed("x")} />),
    ).toContain("false");
  });

  it("reports progress as a clamped whole percent", () => {
    render(<Probe read={useScrollProgress} />);
    expect(screen.getByRole("status")).toHaveTextContent("0");
    page(10_000, 4_500);
    expect(screen.getByRole("status")).toHaveTextContent("50");
    page(10_000, 99_999);
    expect(screen.getByRole("status")).toHaveTextContent("100");
    page(10_000, -50);
    expect(screen.getByRole("status")).toHaveTextContent("0");
  });

  it("reports no progress on a page that fits the window", () => {
    page(800, 0);
    render(<Probe read={useScrollProgress} />);
    expect(screen.getByRole("status")).toHaveTextContent("0");
  });

  it("knows when a long page is scrolled past some screens", () => {
    render(<Probe read={() => useScrolledPast(1.5)} />);
    expect(screen.getByRole("status")).toHaveTextContent("false");
    page(10_000, 1_600);
    expect(screen.getByRole("status")).toHaveTextContent("true");
    page(2_900, 1_600);
    expect(screen.getByRole("status")).toHaveTextContent("false");
  });

  it("knows when an element has scrolled out above the viewport", () => {
    sections({ list: 300 });
    render(<Probe read={() => useElementPassed("list")} />);
    expect(screen.getByRole("status")).toHaveTextContent("false");
    tops.list = -400;
    page(10_000, 100);
    expect(screen.getByRole("status")).toHaveTextContent("true");
  });

  it("treats an element without layout as not passed", () => {
    sections({ flat: 0 });
    (document.getElementById("flat") as HTMLElement).getBoundingClientRect =
      () => ({ bottom: 0, height: 0 }) as DOMRect;
    render(<Probe read={() => useElementPassed("flat")} />);
    expect(screen.getByRole("status")).toHaveTextContent("false");
  });

  it("treats a missing element as not passed", () => {
    render(<Probe read={() => useElementPassed("nowhere")} />);
    expect(screen.getByRole("status")).toHaveTextContent("false");
  });
});

describe("useFooterOverlap", () => {
  function footer(top: number, height = 200) {
    const element = document.createElement("footer");
    element.getBoundingClientRect = () => ({ top, height }) as DOMRect;
    document.body.append(element);
    return element;
  }

  afterEach(() => {
    document.querySelectorAll("body > footer").forEach((e) => e.remove());
  });

  it("is 0 on the server, without a footer, or without layout", () => {
    expect(renderToString(<Probe read={useFooterOverlap} />)).toContain("0");
    render(<Probe read={useFooterOverlap} />);
    expect(screen.getByRole("status")).toHaveTextContent("0");
    footer(500, 0);
    page(10_000, 100);
    expect(screen.getByRole("status")).toHaveTextContent("0");
  });

  it("counts the pixels of footer in view, and none while it is below the fold", () => {
    const element = footer(1_200);
    render(<Probe read={useFooterOverlap} />);
    page(10_000, 100);
    expect(screen.getByRole("status")).toHaveTextContent("0");
    element.getBoundingClientRect = () =>
      ({ top: 800, height: 200 }) as DOMRect;
    page(10_000, 9_000);
    expect(screen.getByRole("status")).toHaveTextContent("200");
  });
});

describe("scrollToTop", () => {
  it("scrolls smoothly and moves focus to the page heading", () => {
    const heading = document.createElement("h1");
    document.body.append(heading);
    scrollToTop();
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: "smooth",
    });
    expect(heading).toHaveFocus();
    expect(heading).toHaveAttribute("tabindex", "-1");
  });

  it("jumps instead when reduced motion is asked for", () => {
    reduced = true;
    scrollToTop();
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "auto" });
  });
});

describe("ReadingProgress", () => {
  it("fills with the scroll and is hidden from assistive technology", () => {
    const { container } = render(<ReadingProgress />);
    const bar = container.querySelector(".v3-progress");
    expect(bar).toHaveAttribute("aria-hidden", "true");
    page(10_000, 4_500);
    expect(bar?.querySelector("i")).toHaveStyle({ transform: "scaleX(0.5)" });
  });

  it("is left out of pages shorter than two screens", () => {
    page(1_500, 0);
    const { container } = render(<ReadingProgress />);
    expect(container.querySelector(".v3-progress")).toBeNull();
  });

  it("is part of the shared header, so every long page has it", () => {
    const { container } = render(
      <SiteHeader brand={null} navLabel="Main" links={[]} controls={null} />,
    );
    expect(container.querySelector("header .v3-progress")).toBeInTheDocument();
  });
});

describe("BackToTop", () => {
  it("appears once a long page is scrolled and goes back to the top", () => {
    render(<BackToTop />);
    expect(screen.queryByRole("button")).toBeNull();
    page(10_000, 2_000);
    fireEvent.click(screen.getByRole("button", { name: "Back to top" }));
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: "smooth",
    });
  });

  it("rides above the footer instead of covering it", () => {
    const footer = document.createElement("footer");
    footer.getBoundingClientRect = () => ({ top: 850, height: 150 }) as DOMRect;
    document.body.append(footer);
    page(10_000, 9_000);
    render(<BackToTop />);
    expect(screen.getByRole("button", { name: "Back to top" })).toHaveStyle({
      bottom: "166px",
    });
    footer.remove();
  });

  it("is named in the page's language", () => {
    page(10_000, 2_000);
    render(
      <LocaleProvider initialLocale="es">
        <BackToTop />
      </LocaleProvider>,
    );
    expect(
      screen.getByRole("button", { name: "Volver arriba" }),
    ).toBeInTheDocument();
  });

  it("is part of the shared footer", () => {
    page(10_000, 2_000);
    render(
      <SiteFooter
        owner="A"
        location="B"
        tagline="t"
        heartLabel="h"
        links={[]}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Back to top" }),
    ).toBeInTheDocument();
  });
});

describe("SectionBar", () => {
  it("stays away until a section is being read", () => {
    sections({ a: 500, b: 1200, c: 2000 });
    page(10_000, 0);
    // Not at the bottom, and no section has reached the reading line.
    const { container } = render(<SectionBar sections={links} />);
    expect(container.querySelector(".v3-sec-bar")).toBeNull();
    tops.a = 40;
    page(10_000, 100);
    expect(container.querySelector(".v3-sec-bar")).toBeInTheDocument();
  });

  it("names the section being read and opens the list", () => {
    sections({ a: -300, b: 50, c: 900 });
    page(10_000, 3_000);
    render(<SectionBar sections={links} />);
    const toggle = screen.getByRole("button", { name: /Beta/ });
    expect(toggle).toHaveTextContent("§02");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).not.toHaveAttribute("aria-controls");

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const list = screen.getByRole("list");
    expect(toggle).toHaveAttribute("aria-controls", list.id);
    const current = within(list).getByRole("link", { name: /Beta/ });
    expect(current).toHaveAttribute("aria-current", "location");
    expect(
      within(list).getByRole("link", { name: /Gamma/ }),
    ).not.toHaveAttribute("aria-current");

    fireEvent.click(within(list).getByRole("link", { name: /Gamma/ }));
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("closes on Escape from the button or from a link", () => {
    sections({ a: 50, b: 900, c: 1900 });
    page(10_000, 100);
    render(<SectionBar sections={links} />);
    const toggle = screen.getByRole("button", { name: /Alpha/ });
    fireEvent.click(toggle);
    fireEvent.keyDown(toggle, { key: "Escape" });
    expect(screen.queryByRole("list")).toBeNull();

    fireEvent.click(toggle);
    fireEvent.keyDown(
      within(screen.getByRole("list")).getByRole("link", { name: /Beta/ }),
      {
        key: "Escape",
      },
    );
    expect(screen.queryByRole("list")).toBeNull();

    fireEvent.click(toggle);
    fireEvent.keyDown(toggle, { key: "Enter" });
    expect(screen.getByRole("list")).toBeInTheDocument();
  });

  it("carries the way back to the top and closes the list", () => {
    sections({ a: 50, b: 900, c: 1900 });
    page(10_000, 100);
    render(<SectionBar sections={links} />);
    fireEvent.click(screen.getByRole("button", { name: /Alpha/ }));
    fireEvent.click(screen.getByRole("button", { name: "Back to top" }));
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: "smooth",
    });
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("uses the label it is given, and shows when told to", () => {
    sections({ a: 900, b: 1900, c: 2900 });
    page(10_000, 0);
    render(<SectionBar sections={links} label="Contents" show />);
    expect(
      screen.getByRole("navigation", { name: "Contents" }),
    ).toBeInTheDocument();
    // Nothing is being read yet, so the bar names the list instead.
    expect(screen.getByRole("button", { name: /§--/ })).toHaveTextContent(
      "Contents",
    );
  });

  it("stays hidden when told to, even mid-page", () => {
    sections({ a: 50, b: 900, c: 1900 });
    page(10_000, 100);
    const { container } = render(<SectionBar sections={links} show={false} />);
    expect(container.querySelector(".v3-sec-bar")).toBeNull();
  });

  it("is named in the page's language", () => {
    sections({ a: 50, b: 900, c: 1900 });
    page(10_000, 100);
    render(
      <LocaleProvider initialLocale="es">
        <SectionBar sections={links} />
      </LocaleProvider>,
    );
    expect(
      screen.getByRole("navigation", { name: "CONTENIDO" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Volver arriba" }),
    ).toBeInTheDocument();
  });
});

describe("SectionRail", () => {
  it("marks the section being read among numbered links", () => {
    sections({ a: -300, b: 50, c: 900 });
    page(10_000, 3_000);
    render(<SectionRail sections={links} label="Contents" />);
    const nav = screen.getByRole("navigation", { name: "Contents" });
    const rail = within(nav).getAllByRole("link");
    expect(rail.map((link) => link.getAttribute("href"))).toEqual([
      "#a",
      "#b",
      "#c",
    ]);
    expect(rail[1]).toHaveAttribute("aria-current", "location");
    expect(rail[0]).not.toHaveAttribute("aria-current");
    expect(rail[2]).toHaveTextContent("§03Gamma");
  });

  it("renders nothing until shown, and defaults its name to the locale's", () => {
    const { container, rerender } = render(
      <SectionRail sections={links} show={false} />,
    );
    expect(container.querySelector(".v3-rail")).toBeNull();
    rerender(<SectionRail sections={links} />);
    expect(
      screen.getByRole("navigation", { name: "CONTENTS" }),
    ).toBeInTheDocument();
  });
});

describe("ContentsIndex sticky index", () => {
  const entries = [
    { n: "01", id: "a", t: "Alpha", s: "first" },
    { n: "02", id: "b", t: "Beta", s: "second" },
  ];

  it("hands over to the rail and the bar once the list scrolls away", () => {
    sections({ a: 700, b: 1700 });
    page(10_000, 0);
    const { container } = render(
      <ContentsIndex title="Contents" entries={entries} />,
    );
    expect(container.querySelector(".v3-rail")).toBeNull();
    expect(container.querySelector(".v3-sec-bar")).toBeNull();

    const list = container.querySelector<HTMLElement>("#contents");
    expect(list).toBeInTheDocument();
    if (list)
      list.getBoundingClientRect = () =>
        ({ bottom: -10, height: 100 }) as DOMRect;
    page(10_000, 900);
    expect(container.querySelector(".v3-rail")).toBeInTheDocument();
    expect(container.querySelector(".v3-sec-bar")).toBeInTheDocument();
    expect(
      within(
        screen.getAllByRole("navigation", {
          name: "Contents",
        })[0] as HTMLElement,
      ).getByRole("link", {
        name: /Beta/,
      }),
    ).toHaveAttribute("href", "#b");
  });

  it("takes a custom id for its list", () => {
    const { container } = render(
      <ContentsIndex title="Contents" entries={entries} id="toc" />,
    );
    expect(container.querySelector("#toc")).toHaveClass("v3-toc");
  });
});

describe("PageContents", () => {
  it("shows the rail and the bar once the element it follows has scrolled away", () => {
    sections({ hero: 300, a: 700, b: 1700 });
    page(10_000, 0);
    const { container } = render(
      <PageContents
        after="hero"
        sections={[
          { id: "a", title: "Alpha" },
          { id: "b", title: "Beta" },
        ]}
      />,
    );
    expect(container.querySelector(".v3-rail")).toBeNull();
    expect(container.querySelector(".v3-sec-bar")).toBeNull();

    tops.hero = -400;
    page(10_000, 900);
    expect(container.querySelector(".v3-rail")).toBeInTheDocument();
    expect(container.querySelector(".v3-sec-bar")).toBeInTheDocument();
  });
});
