"use client";

import {
  applyContrastPreference,
  CONTRAST_COOKIE,
  CONTRAST_MEDIA_QUERY,
  type ContrastPreference,
  readAppliedContrast,
  readStoredContrast,
  resolveContrastPreference,
  writePreference,
} from "@opaso/preferences";
import { useEffect, useRef, useState } from "react";

import { ContrastIcon } from "./icons";

interface ContrastToggleProps {
  /** Visible label, which also names the button, e.g. "High contrast". */
  label: string;
  /** Called when the choice could not be stored (cookies refused). */
  onSaveFailure?: () => void;
}

/**
 * Site-wide High Contrast switch (WCAG technique G174, ADR-0003): swaps the
 * deeper default accent reds for the WCAG AA palette. The choice is stored
 * in the shared `opaso-contrast` cookie (ADR-0006).
 */
export function ContrastToggle({ label, onSaveFailure }: ContrastToggleProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    // Reach the document through the ref rather than the window/document
    // globals (see docs/FORBIDDEN_PATTERNS.md).
    const doc = buttonRef.current?.ownerDocument;
    const view = doc?.defaultView;
    if (!doc || !view) return;
    const root = doc.documentElement;

    // The <head> init script applied the preference before paint; mirror it.
    setHighContrast(readAppliedContrast(root) === "more");

    // Follow OS "increase contrast" changes until the visitor makes a choice.
    if (typeof view.matchMedia !== "function") return;
    const media = view.matchMedia(CONTRAST_MEDIA_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      const next = resolveContrastPreference(
        readStoredContrast(view),
        event.matches,
      );
      applyContrastPreference(root, next);
      setHighContrast(next === "more");
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const doc = buttonRef.current?.ownerDocument;
    const view = doc?.defaultView;
    if (!doc || !view) return;
    const root = doc.documentElement;

    const next: ContrastPreference =
      readAppliedContrast(root) === "more" ? "default" : "more";
    applyContrastPreference(root, next);
    setHighContrast(next === "more");

    if (!writePreference(view, CONTRAST_COOKIE, next)) onSaveFailure?.();
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      className="v3-contrast-toggle"
      aria-pressed={highContrast}
      onClick={toggle}
    >
      <ContrastIcon className="v3-contrast-toggle-icon" />
      <span className="v3-contrast-toggle-label">{label}</span>
    </button>
  );
}
