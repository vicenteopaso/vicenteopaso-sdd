/**
 * Identity data every app shows: who the sites belong to and where to find
 * them. Only these values are shared (spec D-11); copy that mentions them,
 * such as strings in ui.json, stays with each app's content.
 */
export const identity = {
  name: "Vicente Opaso",
  location: "Benalmádena, Málaga",
  email: "vicente@opa.so",
  linkedin: "https://linkedin.com/in/vicenteopaso",
  github: "https://github.com/vicenteopaso",
  sites: {
    personal: "https://opa.so",
    consulting: "https://consulting.opa.so",
  },
} as const;

export type Identity = typeof identity;

/** mailto: link for the shared email address. */
export const mailto = `mailto:${identity.email}` as const;

/** Profiles for JSON-LD sameAs and other "elsewhere on the web" lists. */
export const profileUrls = [identity.linkedin, identity.github] as const;
