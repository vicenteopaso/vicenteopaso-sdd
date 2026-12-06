import { readCookie, THEME_COOKIE } from "@opaso/preferences";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const theme = vi.hoisted(() => ({
  resolvedTheme: "dark" as string | undefined,
  systemTheme: "dark" as string | undefined,
  setTheme: vi.fn(),
}));

vi.mock("next-themes", () => ({
  useTheme: () => theme,
  ThemeProvider: ({ children }: { children: React.ReactNode }) => children,
}));

import { ThemeProvider, ThemeToggle } from "../src";

const storedTheme = () => readCookie(document.cookie, THEME_COOKIE);

afterEach(() => {
  document.cookie = `${THEME_COOKIE}=; Path=/; Max-Age=0`;
  theme.resolvedTheme = "dark";
  theme.systemTheme = "dark";
  vi.restoreAllMocks();
  theme.setTheme.mockReset();
});

describe("ThemeToggle", () => {
  it("is a button named by its label, with decorative glyphs", () => {
    render(<ThemeToggle label="Toggle theme" />);
    const button = screen.getByRole("button", { name: "Toggle theme" });
    expect(button).toHaveAttribute("type", "button");
    for (const glyph of button.querySelectorAll("span")) {
      expect(glyph).toHaveAttribute("aria-hidden", "true");
    }
  });

  it("pins the opposite theme and stores it in the shared cookie", () => {
    render(<ThemeToggle label="Toggle theme" />);
    fireEvent.click(screen.getByRole("button"));
    expect(theme.setTheme).toHaveBeenCalledWith("light");
    expect(storedTheme()).toBe("light");
  });

  it("goes back to the OS theme, and stores system, when that is the opposite", () => {
    theme.resolvedTheme = "light";
    render(<ThemeToggle label="Toggle theme" />);
    fireEvent.click(screen.getByRole("button"));
    expect(theme.setTheme).toHaveBeenCalledWith("system");
    expect(storedTheme()).toBe("system");
  });

  it("still switches, and reports it, when the choice cannot be stored", () => {
    vi.spyOn(document, "cookie", "set").mockImplementation(() => {});
    const onSaveFailure = vi.fn();
    render(<ThemeToggle label="Toggle theme" onSaveFailure={onSaveFailure} />);
    fireEvent.click(screen.getByRole("button"));
    expect(theme.setTheme).toHaveBeenCalledWith("light");
    expect(onSaveFailure).toHaveBeenCalledTimes(1);
  });

  it("does not need a failure handler", () => {
    vi.spyOn(document, "cookie", "set").mockImplementation(() => {});
    render(<ThemeToggle label="Toggle theme" />);
    expect(() => fireEvent.click(screen.getByRole("button"))).not.toThrow();
  });
});

describe("ThemeProvider", () => {
  it("renders its children", () => {
    render(
      <ThemeProvider>
        <p>child</p>
      </ThemeProvider>,
    );
    expect(screen.getByText("child")).toBeInTheDocument();
  });
});
