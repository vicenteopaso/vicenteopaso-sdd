import { identity, mailto } from "@opaso/identity";

import { type Booking, bookingSchema } from "./schema";

/**
 * Site configuration: who the site belongs to and how to book. Name, email
 * and profiles come from @opaso/identity, so both sites read one source
 * (D-11).
 */
export const site = {
  name: identity.name,
  email: identity.email,
  mailto,
  linkedin: identity.linkedin,
  github: identity.github,
  personalSite: identity.sites.personal,
} as const;

/**
 * Cal.com booking pages, exactly as in the brief. Public configuration, not
 * secrets. Parsed on import: a missing or non-Cal.com URL fails the build,
 * with no fallback (CONT-07).
 */
export const booking: Booking = bookingSchema.parse({
  healthCheck: {
    en: "https://cal.com/vicenteopaso/ai-eng-health-check-en",
    es: "https://cal.com/vicenteopaso/ai-eng-health-check-es",
  },
  discovery: {
    en: "https://cal.com/vicenteopaso/15min",
    es: "https://cal.com/vicenteopaso/15min",
  },
  fallbackEmail: identity.email,
});
