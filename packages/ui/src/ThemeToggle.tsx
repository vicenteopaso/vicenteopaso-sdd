"use client";

import {
  nextThemeChoice,
  THEME_COOKIE,
  writePreference,
} from "@opaso/preferences";
import { useTheme } from "next-themes";
import { useRef } from "react";

interface ThemeToggleProps {
  /** Accessible name, e.g. "Toggle theme". */
  label: string;
  /** Called when the choice could not be stored (cookies refused). */
  onSaveFailure?: () => void;
}

/**
 * Binary theme switch (PREF-03): flips to the opposite of what shows, or
 * back to "system" when that opposite is the OS theme. The choice goes to
 * next-themes and to the shared cookie in the same step, so the other
 * *.opa.so site renders it on its next load (D-03).
 */
export function ThemeToggle({ label, onSaveFailure }: ThemeToggleProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { resolvedTheme, systemTheme, setTheme } = useTheme();

  const toggle = () => {
    const choice = nextThemeChoice(resolvedTheme, systemTheme);
    setTheme(choice);
    const view = buttonRef.current?.ownerDocument.defaultView;
    if (view && !writePreference(view, THEME_COOKIE, choice)) {
      onSaveFailure?.();
    }
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={toggle}
      className="v3-nav-btn v3-nav-theme-btn"
      aria-label={label}
    >
      <span aria-hidden="true" className="v3-theme-glyph--sun">
        ☼
      </span>
      <span aria-hidden="true" className="v3-theme-glyph--moon">
        ☾
      </span>
    </button>
  );
}
