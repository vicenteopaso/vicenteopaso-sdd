import { describe, expect, it } from "vitest";

import {
  contentSecurityPolicy,
  securityHeaders,
} from "../security-headers.mjs";

describe("contentSecurityPolicy", () => {
  it("is same-origin only when an app adds nothing", () => {
    expect(contentSecurityPolicy()).toBe(
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self' data:",
        "connect-src 'self'",
        "form-action 'self'",
        "base-uri 'self'",
        "frame-ancestors 'none'",
        "upgrade-insecure-requests",
      ].join("; "),
    );
  });

  it("adds an app's origins in place and keeps 'unsafe-inline' last in script-src", () => {
    const csp = contentSecurityPolicy({
      script: ["https://a.example"],
      worker: ["blob:"],
      frame: ["https://f.example"],
      connect: ["https://c.example"],
      formAction: ["https://p.example"],
    });
    expect(csp.split("; ")).toEqual([
      "default-src 'self'",
      "script-src 'self' https://a.example 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self' data:",
      "worker-src 'self' blob:",
      "frame-src https://f.example",
      "connect-src 'self' https://c.example",
      "form-action 'self' https://p.example",
      "base-uri 'self'",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests",
    ]);
  });
});

describe("securityHeaders", () => {
  it("sends the CSP first, then the fixed hardening headers", () => {
    const headers = securityHeaders();
    expect(headers.map((h) => h.key)).toEqual([
      "Content-Security-Policy",
      "Cross-Origin-Opener-Policy",
      "X-Frame-Options",
      "X-Content-Type-Options",
      "Referrer-Policy",
      "Permissions-Policy",
      "Strict-Transport-Security",
    ]);
    expect(headers[0].value).toBe(contentSecurityPolicy());
    expect(Object.fromEntries(headers.map((h) => [h.key, h.value]))).toEqual(
      expect.objectContaining({
        "X-Frame-Options": "DENY",
        "Strict-Transport-Security":
          "max-age=63072000; includeSubDomains; preload",
      }),
    );
  });
});
