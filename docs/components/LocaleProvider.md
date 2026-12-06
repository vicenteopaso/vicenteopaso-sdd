# LocaleProvider

Client-side locale context provider. Makes the active locale available to all child components, persists the preference to a cookie for the server-side proxy, and keeps `<html lang>` in sync.

**File**: `packages/ui/src/LocaleProvider.tsx` (`@opaso/ui`)

## Behaviour

1. Reads initial locale from the `[lang]` route segment (`initialLocale` prop)
2. Exposes `{ locale }` via `useLocale()` to any descendant
3. On mount and on locale change, writes the shared `opaso-locale` cookie so the proxy of either site (opa.so or consulting.opa.so) detects it on the next unprefixed request ([ADR-0006](../adr/0006-shared-preference-cookies-next-themes-bridge.md))
4. Exposes `setLocale(locale)`, which updates the context and the cookie

## Props

| Prop            | Type           | Description                            |
| --------------- | -------------- | -------------------------------------- |
| `initialLocale` | `"en" \| "es"` | Locale from the `[lang]` route segment |
| `children`      | `ReactNode`    | Child tree                             |

## Hook

```ts
import { useLocale } from "@opaso/ui";

const { locale, setLocale } = useLocale();
```

## Testing

Covered by `packages/ui/test/locale-provider.test.tsx`.
