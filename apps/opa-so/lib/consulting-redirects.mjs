/**
 * opa.so's /consulting paths move to the consulting site (OPA-01): 308s,
 * with the query string kept (Next.js passes it on). They run in Vercel's
 * routing, before the proxy, so proxy.ts never sees these paths.
 *
 * Plain JS, because next.config.mjs imports it; the URL is
 * @opaso/identity's `sites.consulting`, which a unit test checks.
 */
export const CONSULTING_ORIGIN = "https://consulting.opa.so";

/** Next.js redirect rules (permanent: 308). */
export const consultingRedirects = [
  {
    source: "/consulting",
    destination: CONSULTING_ORIGIN,
    permanent: true,
  },
  {
    source: "/consulting/:path*",
    destination: `${CONSULTING_ORIGIN}/:path*`,
    permanent: true,
  },
  {
    source: "/:lang(en|es)/consulting",
    destination: `${CONSULTING_ORIGIN}/:lang`,
    permanent: true,
  },
  {
    source: "/:lang(en|es)/consulting/:path*",
    destination: `${CONSULTING_ORIGIN}/:lang/:path*`,
    permanent: true,
  },
];
