import type { Locale } from "@opaso/i18n";

import { BookingLink } from "@/app/components/BookingLink";
import {
  content,
  partnerRateView,
  rateCardGroups,
  rateCardValidUntil,
} from "@/content";
import { tiers } from "@/content/pricing";
import { site } from "@/content/site";

/**
 * The rate card (PAGE-02, PAGE-03): the sections of the design reference,
 * in order, with its copy word for word. Unlisted, not secret (ROUTE-04,
 * ADR-0008): the page's metadata and response header say noindex.
 */
export function RateCard({ locale }: { locale: Locale }) {
  return (
    <div className="c-landing c-rates">
      <Hero locale={locale} />
      <PriceTable locale={locale} />
      <Terms locale={locale} />
    </div>
  );
}

function Hero({ locale }: { locale: Locale }) {
  const { hero } = content(locale).rates;
  return (
    // The shared hero (@opaso/ui), as on the landing page and opa.so (T8.11);
    // "Fixed price." on its own line (T8.9).
    <section
      className="v3-hero-section c-hero-plain"
      aria-labelledby="hero-heading"
    >
      <div className="v3-hero-grid">
        <div>
          <p className="v3-hero-label">{hero.eyebrow}</p>
          <h1 id="hero-heading" className="v3-hero-h1">
            {hero.heading.lead}
            <span className="v3-accent-text c-heading-accent">
              {hero.heading.accent}
            </span>
          </h1>
          <p className="v3-hero-sub">{hero.intro}</p>
        </div>
        <dl className="c-facts">
          <div className="c-fact">
            <dt>{hero.validUntil}</dt>
            <dd>{rateCardValidUntil(locale)}</dd>
          </div>
          <div className="c-fact">
            <dt>{hero.currency.label}</dt>
            <dd>{hero.currency.value}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function PriceTable({ locale }: { locale: Locale }) {
  const { table } = content(locale).rates;
  const groups = rateCardGroups(locale);
  return (
    // Only this table may scroll sideways (PAGE-04). The section is the
    // scroll box: named, and focusable so keyboard users can scroll it
    // (WCAG 2.1.1; axe's scrollable-region-focusable rule).
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrollable region must take focus
    <section aria-label={table.label} className="c-table-scroll" tabIndex={0}>
      <table className="c-price-table" aria-label={table.label}>
        <thead>
          <tr>
            <th scope="col">{table.columns.engagement}</th>
            <th scope="col">{table.columns.effort}</th>
            {tiers.map((tier) => (
              <th key={tier} scope="col" className="c-num">
                {table.columns[tier]}
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((group) => (
          <tbody key={group.practice}>
            <tr className="c-group-row">
              <th scope="rowgroup" colSpan={2 + tiers.length}>
                {group.label}
              </th>
            </tr>
            {group.rows.map((row) =>
              row.kind === "engagement" ? (
                <tr key={row.id} data-engagement={row.id}>
                  <th scope="row" className="c-engagement-name">
                    <strong>{row.name}</strong>
                    <span className="c-scope">{row.scope}</span>
                  </th>
                  <td className="c-muted">{row.effort}</td>
                  {tiers.map((tier) => (
                    <td
                      key={tier}
                      className={
                        row.prices[tier] === table.free
                          ? "c-num c-price c-free v3-accent-text"
                          : "c-num c-price"
                      }
                    >
                      {row.prices[tier]}
                    </td>
                  ))}
                </tr>
              ) : (
                <tr key={row.id} className="c-partner-row" data-partner-row>
                  <th scope="row" className="c-engagement-name">
                    <span className="c-badge c-badge-row">{row.tag}</span>
                    <strong>{row.name}</strong>
                    <span className="c-scope">{row.note}</span>
                  </th>
                  <td className="c-muted">{row.effort}</td>
                  {tiers.map((tier) => (
                    <td key={tier} className="c-num c-price">
                      <s className="c-was">{row.prices[tier].was}</s>{" "}
                      <span className="c-now">{row.prices[tier].now}</span>
                    </td>
                  ))}
                </tr>
              ),
            )}
          </tbody>
        ))}
      </table>
    </section>
  );
}

function Terms({ locale }: { locale: Locale }) {
  const { terms, cta } = content(locale).rates;
  const partner = partnerRateView(locale);
  return (
    <section id="terms" aria-labelledby="terms-heading" className="c-section">
      <h2 id="terms-heading" className="c-label c-muted">
        {terms.heading}
      </h2>
      {/* The reference's order: Payment, Partner rate, Tier, On-site,
          Access, IP (D-09). */}
      <dl className="c-terms">
        <div className="c-term">
          <dt>{terms.payment.term}</dt>
          <dd>{terms.payment.detail}</dd>
        </div>
        {partner ? (
          <div className="c-term" data-partner-term>
            <dt>{terms.partnerRate.term}</dt>
            <dd>
              {partner.rateCardTerm}
              <ul className="c-term-list">
                {partner.conditions.map((condition) => (
                  <li key={condition}>{condition}</li>
                ))}
              </ul>
            </dd>
          </div>
        ) : null}
        {(["tier", "onSite", "access", "ip"] as const).map((key) => (
          <div key={key} className="c-term">
            <dt>{terms[key].term}</dt>
            <dd>{terms[key].detail}</dd>
          </div>
        ))}
      </dl>
      <div className="c-actions">
        <BookingLink
          page="rates"
          locale={locale}
          className="v3-btn v3-btn-primary c-btn"
        >
          {cta.book}
        </BookingLink>
        <a href={site.mailto} className="v3-btn v3-btn-outline c-btn c-upper">
          {site.email}
        </a>
      </div>
    </section>
  );
}
