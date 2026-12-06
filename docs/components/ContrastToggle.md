# ContrastToggle

Site-wide High Contrast switch in the top navigation. It swaps the deeper default accent reds for the WCAG 2.1 AA palette on every page. This is the control that WCAG technique G174 requires; see [ADR-0003](../adr/0003-high-contrast-mode-conforming-alternate.md).

**File**: `packages/ui/src/ContrastToggle.tsx` (`@opaso/ui`) · **Logic**: `packages/preferences/src/contrast.ts`

## Overview

- [BrutalistNav](./BrutalistNav.md) renders it in the right-hand controls, before the locale and theme toggles.
- It sets `data-contrast="more"` on `<html>`. `packages/tokens/src/tokens.css` keys the High Contrast tokens off that attribute.
- It saves an explicit choice in the shared `opaso-contrast` cookie (`"more"` or `"default"`), so it applies on opa.so and consulting.opa.so ([ADR-0006](../adr/0006-shared-preference-cookies-next-themes-bridge.md)).
- With no saved choice, it follows the OS `prefers-contrast: more` setting, including live changes.
- The first `<head>` script in `app/[lang]/layout.tsx` (`preferencesInitScript` from `@opaso/preferences`) applies the preference before first paint, so High Contrast visitors never see the default palette flash.

## Props

| Prop            | Type         | Description                                                                 |
| --------------- | ------------ | --------------------------------------------------------------------------- |
| `label`         | `string`     | Visible label and accessible name; opa.so passes `t("nav.highContrast")`    |
| `onSaveFailure` | `() => void` | Optional. Called when the cookie did not save; the choice still applies now |

## States

| State                 | `aria-pressed` | Look                                                   |
| --------------------- | -------------- | ------------------------------------------------------ |
| Off (default palette) | `false`        | Outlined chip, `--v3-fg` border and text               |
| On (High Contrast)    | `true`         | Inverted chip, `--v3-fg` background and `--v3-bg` text |

- The pressed look is driven in CSS by the `<html>` attribute, not React state, so it's already correct before hydration.
- Below 480px the label is visually hidden and the chip becomes a 24×24 icon button, so the nav still reflows at 320px. The label remains the button's accessible name.

## Accessibility

- It's a native `<button type="button">` with `aria-pressed`. It's keyboard operable (Tab, then Enter or Space) and announced as a toggle button.
- The accessible name is the visible label: "High contrast" in English, "Alto contraste" in Spanish. It doesn't change with state. The 14px `ContrastIcon` (an inline SVG from `icons.tsx`) is `aria-hidden`.
- Text contrast is about 18:1 in both states and both themes. Focus shows a 2px `--v3-fg` outline.
- The target is at least 24×24 (WCAG 2.2 SC 2.5.8).
- Under `forced-colors: active`, the pressed state uses `Highlight` and `HighlightText`, so it survives Windows contrast themes.

## Design Tokens

High Contrast overrides in `packages/tokens/src/tokens.css`:

| Token                              | Light default | Light High Contrast | Dark default  | Dark High Contrast |
| ---------------------------------- | ------------- | ------------------- | ------------- | ------------------ |
| `--v3-accent` / `--v3-accent-text` | `#9b1219`     | `#891016`           | `#b3141c`     | `#eb4747`          |
| `--v3-on-accent`                   | `--v3-bg`     | `--v3-bg`           | `--v3-fg`     | `--v3-bg`          |
| `--v3-muted`                       | `#6b6760`     | `#4f4b45`           | `#8a847a`     | `#aaa398`          |
| `--v3-rule`                        | `#e3ded4`     | `#8a847a`           | `#26231e`     | `#6b665d`          |
| `--v3-accent-inverse`              | `#b91c1c`     | `#eb4747`           | `--v3-accent` | `#891016`          |

High Contrast applies the same rules in both themes: the accent moves away from the background, muted text reaches 7:1, rules reach 3:1, and red on inverted blocks (`background: var(--v3-fg)`) reaches 4.5:1. See [DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md) for the ratios; `packages/tokens/test/palette-contrast.test.ts` enforces them.

## Usage

```tsx
import { ContrastToggle } from "@opaso/ui";

<ContrastToggle label={t("nav.highContrast")} onSaveFailure={warn} />;
```

## Testing

- **Unit**: `packages/ui/test/contrast-toggle.test.tsx` covers the label, `aria-pressed`, the cookie write, following OS changes, listener cleanup and refused cookies. `packages/preferences/test/script.test.ts` covers the preference logic and the inline script. `packages/tokens/test/palette-contrast.test.ts` checks every palette's contrast ratios.
- **E2E**: `test/e2e/high-contrast.spec.ts`
- **Accessibility**: `test/a11y/axe.spec.ts` asserts that the toggle is on every page and passes axe in every presentation.
- **Visual**: `test/visual/components/contrast-toggle.visual.spec.ts` captures the header in both themes, with the toggle off and on, plus mobile.
