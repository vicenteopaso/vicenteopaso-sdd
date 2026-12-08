"use client";

/* eslint-disable no-restricted-globals -- Opening a <details> for a link
   that targets it reads the URL's hash and listens to hashchange and to
   clicks on links anywhere in the page: state outside any component's tree,
   which a ref cannot reach. The only DOM write is the ref's own `open`. */

import { type RefObject, useEffect } from "react";

/**
 * Opens the <details> behind `ref` and scrolls it into view whenever the
 * URL's hash is `#id` (CONSULT-16): on load, on hashchange, and on a click
 * on a link to it while the hash is already set (no hashchange fires then).
 */
export function useOpenOnHash(
  ref: RefObject<HTMLDetailsElement | null>,
  id: string,
) {
  useEffect(() => {
    const hash = `#${id}`;
    const reveal = () => {
      const details = ref.current;
      if (!details) return;
      details.open = true;
      details.scrollIntoView({ block: "start" });
    };
    const targeted = () => window.location.hash === hash;
    const onHash = () => {
      if (targeted()) reveal();
    };
    const onClick = (event: MouseEvent) => {
      const link =
        event.target instanceof Element
          ? event.target.closest(`a[href="${hash}"]`)
          : null;
      if (link && targeted()) reveal();
    };

    onHash();
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, [ref, id]);
}
