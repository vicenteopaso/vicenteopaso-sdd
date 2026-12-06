/**
 * The inline <head> script every app renders before anything else
 * (ADR-0006). It runs before paint and before next-themes' own script:
 *
 * 1. Migration (PREF-02, D-02): a value stored the old way (localStorage
 *    `theme`, `contrast`, `preferred-locale`, or the host-only
 *    `preferred-locale` cookie) is copied to the shared cookie when that
 *    cookie is absent. The shared cookie wins when both exist. Old copies
 *    are deleted only once the shared cookie is readable, so a browser that
 *    refuses cookies keeps its old values.
 * 2. Theme bridge (D-03): the `opaso-theme` cookie is written to
 *    localStorage `theme`, the per-site copy next-themes reads, or that key
 *    is removed for "system". next-themes then paints the shared choice
 *    with no flash. Without a cookie, localStorage is left alone.
 * 3. High Contrast (ADR-0003): `data-contrast="more"` on <html> when the
 *    cookie says "more", or when there is no choice and the OS asks for
 *    more contrast.
 *
 * Every storage and cookie access is guarded independently: a blocked
 * store reads as "no choice", so defaults still apply. The script is
 * tested by running it (test/script.test.ts); it mirrors cookieDomainFor,
 * isSecureCookie and serializePreferenceCookie in cookies.ts.
 */
import { CONTRAST_ATTRIBUTE, CONTRAST_MEDIA_QUERY } from "./contrast";
import {
  CONTRAST_COOKIE,
  COOKIE_MAX_AGE,
  LEGACY,
  LOCALE_COOKIE,
  PREFERENCE_LOCALES,
  THEME_COOKIE,
} from "./cookies";

const q = JSON.stringify;

export const preferencesInitScript = [
  "(function(){",
  "var d=document,h=location.hostname,",
  'D=/(^|\\.)opa\\.so$/.test(h)?".opa.so":/(^|\\.)opa\\.test$/.test(h)?".opa.test":"",',
  'S=D===".opa.so"||location.protocol==="https:",ls=null;',
  "try{ls=localStorage}catch(e){}",
  'function g(n){try{var m=d.cookie.match(new RegExp("(?:^|;\\\\s*)"+n+"=([^;]*)"));return m?m[1]:null}catch(e){return null}}',
  `function s(n,v){try{d.cookie=n+"="+v+(D?"; Domain="+D:"")+"; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax"+(S?"; Secure":"")}catch(e){}return g(n)===v}`,
  "function lg(k){try{return ls&&ls.getItem(k)}catch(e){return null}}",
  "function ld(k){try{ls&&ls.removeItem(k)}catch(e){}}",
  "function lw(k,v){try{ls&&ls.setItem(k,v)}catch(e){}}",
  // 1. Migration
  `var t=g(${q(THEME_COOKIE)}),c=g(${q(CONTRAST_COOKIE)}),l=g(${q(LOCALE_COOKIE)}),o;`,
  `if(t===null){o=lg(${q(LEGACY.themeStorageKey)});if(o==="light"||o==="dark"||o==="system"){s(${q(THEME_COOKIE)},o)}}`,
  `if(c===null){o=lg(${q(LEGACY.contrastStorageKey)});if(o==="more"||o==="default"){c=o;s(${q(CONTRAST_COOKIE)},o)}}`,
  `if(g(${q(CONTRAST_COOKIE)})!==null){ld(${q(LEGACY.contrastStorageKey)})}`,
  `if(l===null){o=g(${q(LEGACY.localeCookie)})||lg(${q(LEGACY.localeStorageKey)});if(${q(PREFERENCE_LOCALES)}.indexOf(o)>-1){s(${q(LOCALE_COOKIE)},o)}}`,
  `if(g(${q(LOCALE_COOKIE)})!==null){ld(${q(LEGACY.localeStorageKey)});try{d.cookie=${q(`${LEGACY.localeCookie}=; Path=/; Max-Age=0`)}}catch(e){}}`,
  // 2. Theme bridge
  `if(t==="system"){ld(${q(LEGACY.themeStorageKey)})}else if(t==="light"||t==="dark"){lw(${q(LEGACY.themeStorageKey)},t)}`,
  // 3. High Contrast
  "var m=false;",
  `try{m=matchMedia(${q(CONTRAST_MEDIA_QUERY)}).matches}catch(e){}`,
  `if(c==="more"||(c!=="default"&&m)){d.documentElement.setAttribute(${q(CONTRAST_ATTRIBUTE)},"more")}`,
  "})();",
].join("");
