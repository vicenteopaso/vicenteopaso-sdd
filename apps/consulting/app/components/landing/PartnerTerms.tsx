"use client";

import { useRef } from "react";

import { landingSectionIds } from "@/lib/landing";
import { useOpenOnHash } from "@/lib/use-open-on-hash";

/**
 * The partner rate terms (CONSULT-16): a collapsed <details> that opens
 * when a link targets it ("Terms ↓" in §07, or #partner-terms in a shared
 * URL). Without JavaScript it stays a plain <details>.
 */
export function PartnerTerms({
  summary,
  conditions,
}: {
  summary: string;
  conditions: readonly string[];
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  useOpenOnHash(ref, landingSectionIds.partnerTerms);

  return (
    <details
      ref={ref}
      id={landingSectionIds.partnerTerms}
      className="c-note c-partner-terms"
    >
      <summary>{summary}</summary>
      <ul>
        {conditions.map((condition) => (
          <li key={condition}>{condition}</li>
        ))}
      </ul>
    </details>
  );
}
