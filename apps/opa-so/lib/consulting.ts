import type { Locale } from "@opaso/i18n";
import { identity } from "@opaso/identity";

/** Where on opa.so a consulting link sits: the utm_medium value (OPA-02). */
export type ConsultingLinkPlace = "nav" | "section" | "footer";

/**
 * A link to the consulting site in the visitor's locale, tagged so its
 * analytics can tell which opa.so link a visit came from (OPA-02, D-12).
 */
export function consultingUrl(
  locale: Locale,
  place: ConsultingLinkPlace,
): string {
  const url = new URL(`/${locale}`, identity.sites.consulting);
  url.searchParams.set("utm_source", "opa.so");
  url.searchParams.set("utm_medium", place);
  return url.toString();
}
