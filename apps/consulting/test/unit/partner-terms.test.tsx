import { fireEvent, render, renderHook } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { PartnerTerms } from "@/app/components/landing/PartnerTerms";
import { useOpenOnHash } from "@/lib/use-open-on-hash";

const terms = ["One", "Two"];

function renderTerms() {
  const { container } = render(
    <>
      <a href="#partner-terms">Terms ↓</a>
      <PartnerTerms summary="Partner rate terms" conditions={terms} />
    </>,
  );
  return {
    details: container.querySelector("details") as HTMLDetailsElement,
    link: container.querySelector("a") as HTMLAnchorElement,
  };
}

// The "Terms ↓" link lands on open terms (CONSULT-16).
describe("PartnerTerms", () => {
  beforeAll(() => {
    // jsdom has no layout, so no scrollIntoView.
    Element.prototype.scrollIntoView = () => {};
  });
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("starts closed without the hash", () => {
    expect(renderTerms().details.open).toBe(false);
  });

  it("opens on load when the URL targets it", () => {
    window.history.replaceState(null, "", "/en#partner-terms");
    const { details } = renderTerms();
    expect(details.id).toBe("partner-terms");
    expect(details.open).toBe(true);
  });

  it("opens on hashchange", () => {
    const { details } = renderTerms();
    window.history.replaceState(null, "", "/en#partner-terms");
    fireEvent(window, new HashChangeEvent("hashchange"));
    expect(details.open).toBe(true);
  });

  it("reopens on a link click when the hash is already set", () => {
    window.history.replaceState(null, "", "/en#partner-terms");
    const { details, link } = renderTerms();
    details.open = false;
    fireEvent.click(link);
    expect(details.open).toBe(true);
  });

  it("ignores clicks that are not on a link to it, or come without the hash", () => {
    const { details, link } = renderTerms();
    fireEvent.click(link);
    expect(details.open).toBe(false);

    window.history.replaceState(null, "", "/en#partner-terms");
    details.open = false;
    fireEvent.click(details.querySelector("li") as HTMLLIElement);
    fireEvent.click(document);
    expect(details.open).toBe(false);
  });

  it("does nothing when there is no element behind the ref", () => {
    window.history.replaceState(null, "", "/en#partner-terms");
    const ref = { current: null };
    expect(() =>
      renderHook(() => useOpenOnHash(ref, "partner-terms")),
    ).not.toThrow();
  });
});
