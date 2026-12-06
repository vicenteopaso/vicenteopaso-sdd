import {
  CONTRAST_ATTRIBUTE,
  CONTRAST_COOKIE,
  readCookie,
} from "@opaso/preferences";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ContrastToggle } from "../src";

type ChangeListener = (event: MediaQueryListEvent) => void;

// Controllable stand-in for matchMedia("(prefers-contrast: more)"). The
// component reaches it through document.defaultView, so install it there.
function installMatchMedia(initialMatches: boolean) {
  const listeners = new Set<ChangeListener>();
  const media = {
    matches: initialMatches,
    media: "(prefers-contrast: more)",
    addEventListener: vi.fn((_type: string, listener: ChangeListener) => {
      listeners.add(listener);
    }),
    removeEventListener: vi.fn((_type: string, listener: ChangeListener) => {
      listeners.delete(listener);
    }),
  };
  Object.defineProperty(document.defaultView as Window, "matchMedia", {
    configurable: true,
    writable: true,
    value: vi.fn(() => media),
  });
  return {
    media,
    change(matches: boolean) {
      media.matches = matches;
      act(() => {
        for (const listener of listeners) {
          listener({ matches } as MediaQueryListEvent);
        }
      });
    },
  };
}

const html = () => document.documentElement;
const getToggle = () => screen.getByRole("button", { name: "High contrast" });

const storedChoice = () => readCookie(document.cookie, CONTRAST_COOKIE);

afterEach(() => {
  document.cookie = `${CONTRAST_COOKIE}=; Path=/; Max-Age=0`;
  html().removeAttribute(CONTRAST_ATTRIBUTE);
  Reflect.deleteProperty(document.defaultView as Window, "matchMedia");
  vi.restoreAllMocks();
});

describe("ContrastToggle", () => {
  it("renders an unpressed toggle button named by its visible label", () => {
    render(<ContrastToggle label="High contrast" />);

    const toggle = getToggle();
    expect(toggle).toHaveAttribute("type", "button");
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(toggle).toHaveTextContent("High contrast");
  });

  it("hides the decorative icon from assistive technology", () => {
    render(<ContrastToggle label="High contrast" />);

    expect(getToggle().querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("reflects a preference the head script applied before hydration", () => {
    html().setAttribute(CONTRAST_ATTRIBUTE, "more");

    render(<ContrastToggle label="High contrast" />);

    expect(getToggle()).toHaveAttribute("aria-pressed", "true");
  });

  it("switches High Contrast on and off, saving each choice", () => {
    render(<ContrastToggle label="High contrast" />);

    fireEvent.click(getToggle());
    expect(getToggle()).toHaveAttribute("aria-pressed", "true");
    expect(html()).toHaveAttribute(CONTRAST_ATTRIBUTE, "more");
    expect(storedChoice()).toBe("more");

    fireEvent.click(getToggle());
    expect(getToggle()).toHaveAttribute("aria-pressed", "false");
    expect(html()).not.toHaveAttribute(CONTRAST_ATTRIBUTE);
    expect(storedChoice()).toBe("default");
  });

  it("is named by the label the app passes", () => {
    render(<ContrastToggle label="Alto contraste" />);

    expect(
      screen.getByRole("button", { name: "Alto contraste" }),
    ).toBeInTheDocument();
  });

  it("follows OS contrast changes until the visitor makes a choice", () => {
    const os = installMatchMedia(false);
    render(<ContrastToggle label="High contrast" />);

    os.change(true);
    expect(getToggle()).toHaveAttribute("aria-pressed", "true");
    expect(html()).toHaveAttribute(CONTRAST_ATTRIBUTE, "more");

    fireEvent.click(getToggle());
    os.change(true);
    expect(getToggle()).toHaveAttribute("aria-pressed", "false");
    expect(html()).not.toHaveAttribute(CONTRAST_ATTRIBUTE);
  });

  it("stops listening for OS changes when unmounted", () => {
    const os = installMatchMedia(false);
    const { unmount } = render(<ContrastToggle label="High contrast" />);

    unmount();

    expect(os.media.removeEventListener).toHaveBeenCalledWith(
      "change",
      expect.any(Function),
    );
  });

  it("still switches, and reports it, when the choice cannot be saved", () => {
    vi.spyOn(document, "cookie", "set").mockImplementation(() => {});
    const onSaveFailure = vi.fn();
    render(
      <ContrastToggle label="High contrast" onSaveFailure={onSaveFailure} />,
    );

    fireEvent.click(getToggle());

    expect(getToggle()).toHaveAttribute("aria-pressed", "true");
    expect(html()).toHaveAttribute(CONTRAST_ATTRIBUTE, "more");
    expect(onSaveFailure).toHaveBeenCalledTimes(1);
  });

  it("does not need a failure handler", () => {
    vi.spyOn(document, "cookie", "set").mockImplementation(() => {});
    render(<ContrastToggle label="High contrast" />);

    expect(() => fireEvent.click(getToggle())).not.toThrow();
  });

  it("follows the OS only while the shared cookie holds no choice", () => {
    document.cookie = `${CONTRAST_COOKIE}=default; Path=/`;
    const os = installMatchMedia(false);
    render(<ContrastToggle label="High contrast" />);

    os.change(true);
    expect(getToggle()).toHaveAttribute("aria-pressed", "false");
  });
});
