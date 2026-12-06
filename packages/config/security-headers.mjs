// Security-header base for every app (SEC-01). An app adds only the origins
// it really talks to; everything else is the same on every site.
//
// Directive order is fixed so the header value an app sends stays stable,
// byte for byte, as apps move onto this base.

const SELF = "'self'";

/**
 * Builds the Content-Security-Policy value.
 *
 * @param {import("./security-headers.d.mts").CspSources} [sources]
 * @returns {string}
 */
export function contentSecurityPolicy(sources = {}) {
  const { script = [], worker, frame, connect = [], formAction = [] } = sources;
  const directives = [
    `default-src ${SELF}`,
    // Next.js writes inline scripts, so 'unsafe-inline' stays last.
    ["script-src", SELF, ...script, "'unsafe-inline'"].join(" "),
    // Next.js style tags and Tailwind.
    `style-src ${SELF} 'unsafe-inline'`,
    `img-src ${SELF} data:`,
    `font-src ${SELF} data:`,
  ];
  // Only apps that start workers or embed frames get these directives;
  // otherwise default-src 'self' applies.
  if (worker) directives.push(["worker-src", SELF, ...worker].join(" "));
  if (frame) directives.push(["frame-src", ...frame].join(" "));
  directives.push(
    ["connect-src", SELF, ...connect].join(" "),
    ["form-action", SELF, ...formAction].join(" "),
    `base-uri ${SELF}`,
    // Clickjacking protection (also X-Frame-Options below).
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
    // Trusted Types stay off until Next.js and its tooling stop assigning
    // innerHTML and script.src without TrustedHTML/TrustedScriptURL.
  );
  return directives.join("; ");
}

/**
 * The full security-header list for next.config `headers()`.
 *
 * @param {import("./security-headers.d.mts").CspSources} [sources]
 * @returns {{ key: string; value: string }[]}
 */
export function securityHeaders(sources = {}) {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(sources) },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "geolocation=(), microphone=(), camera=(), interest-cohort=()",
    },
    {
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains; preload",
    },
  ];
}
