---
name: Cookie Policy
title: Cookie Policy
slug: cookie-policy
description: "Cookie Policy for opa.so: which cookies and local storage the site uses, why, and how to manage them under the GDPR."
---

## What Are Cookies?

Cookies are small text files stored on your device. Some are essential for security or website functionality; others (not used here) track behavior for analytics or advertising.

## Cookies Used on This Site

opa.so uses **four cookies**: one for security and three to remember your display and language preferences. None is used for tracking.

### 1. Strictly Necessary Security Cookie (Cloudflare Turnstile)

- Purpose: Verify legitimate visitors and block bots on the contact form.
- Set by: Cloudflare, only when the contact form's Turnstile check loads.
- Example cookie: `cf_clearance`
- Personal data processed: minimal technical data required for verification.
- Necessity: Required for site security and functionality.
- Legal basis: **Legitimate Interest** (Article 6(1)(f) GDPR).

### 2. Functional Cookies (Display and Language Preferences)

These three cookies are shared by opa.so and its subdomains, so a choice made on one opa.so site also applies on the others.

| Name             | Purpose                                                                                         | Values                    |
| ---------------- | ----------------------------------------------------------------------------------------------- | ------------------------- |
| `opaso-theme`    | Remembers your light, dark or system theme.                                                     | `light`, `dark`, `system` |
| `opaso-contrast` | Remembers whether High Contrast mode is on.                                                     | `more`, `default`         |
| `opaso-locale`   | Remembers your language, so the right language is served on your next visit without a redirect. | `en`, `es`                |

- **Set by**: The site itself: `opaso-locale` when you visit any page, the other two when you use the theme or High Contrast toggle.
- **Expiry**: 1 year (`max-age=31536000`).
- **Personal data processed**: None. They store only the values above.
- **Legal basis**: **Legitimate Interest** (Article 6(1)(f) GDPR): required to show the site in the language and display settings you chose.

Earlier versions of the site used a `preferred-locale` cookie for the language. On your next visit its value moves to `opaso-locale` and the old cookie is deleted.

### No Analytics, Marketing, or Tracking Cookies

We do not use Google Analytics, marketing trackers, or any third-party advertising cookies. Our page-view and performance measurement (Vercel Web Analytics and Speed Insights) does not use cookies.

## Local Storage and Session Storage

The site also saves a few preferences in your browser's storage. These values stay on your device and are not sent to our servers:

- `theme` (local storage): A copy of the `opaso-theme` cookie that the theme switcher reads. Kept until you clear site data.
- `sentryReplaySession` (session storage): Groups session-replay data for a single visit, only when a replay is recorded (see the [Privacy Policy](/en/privacy-policy)). Kept until you close the tab.

Earlier versions of the site also stored `contrast` and `preferred-locale` in local storage. On your next visit their values move to the cookies above and the old entries are deleted.

## Cookie Management

The Turnstile cookie is essential for bot protection and cannot be disabled without breaking the contact form.

You can delete the preference cookies and the storage entries above at any time from your browser's site-data settings. The site will then fall back to your browser's language and default display settings.

## More Information

Cloudflare Cookies: https://www.cloudflare.com/cookies/  
Cloudflare Privacy: https://www.cloudflare.com/privacypolicy/  
Formspree Security: https://formspree.io/security/

_Last updated: December 7, 2026_
