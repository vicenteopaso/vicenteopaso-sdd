import type { Locale } from "@opaso/i18n";
import type { ReactNode } from "react";

import { BookingLink } from "@/app/components/BookingLink";
import { content, landingEngagements, partnerRateView } from "@/content";
import { site } from "@/content/site";
import { contentsOrder, landingSectionIds as ids } from "@/lib/landing";

/**
 * consulting.opa.so's landing page (PAGE-01, PAGE-03, PAGE-04): the sections
 * of the design reference, in order, with its copy word for word. The
 * header and footer come from the layout.
 */
export function LandingPage({ locale }: { locale: Locale }) {
  const copy = content(locale);

  return (
    // Spanish pages carry the English copy until phase 8: mark its language.
    <div
      className="c-landing"
      lang={copy.lang === locale ? undefined : copy.lang}
    >
      <Hero locale={locale} />
      <KeyFigures locale={locale} />
      <Problem locale={locale} />
      <Practices locale={locale} />
      <Engagements locale={locale} />
      <Process locale={locale} />
      <TrackRecord locale={locale} />
      <Faq locale={locale} />
      <Contact locale={locale} />
    </div>
  );
}

/** §NN and the section's <h2>, which names the section. */
function SectionHeading({
  id,
  number,
  children,
  inverse = false,
}: {
  id: string;
  number: string;
  children: ReactNode;
  inverse?: boolean;
}) {
  return (
    <>
      <p
        className={`c-sec-num ${inverse ? "c-accent-inverse" : "v3-accent-text"}`}
      >
        {number}
      </p>
      <h2 id={`${id}-heading`} className="c-h2">
        {children}
      </h2>
    </>
  );
}

/** The site's email beside a booking button (BOOK-06). */
function FallbackEmail() {
  return (
    <a href={site.mailto} className="c-fallback-email">
      → {site.email}
    </a>
  );
}

function Hero({ locale }: { locale: Locale }) {
  const { hero, contents } = content(locale).home;
  return (
    <section className="c-hero c-split" aria-labelledby="hero-heading">
      <div className="c-split-main">
        <p className="c-eyebrow">{hero.eyebrow}</p>
        <h1 id="hero-heading" className="c-h1">
          {hero.heading.lead}
          <span className="v3-accent-text">{hero.heading.accent}</span>
        </h1>
        <p className="c-lede">{hero.intro}</p>
        <div className="c-actions">
          <BookingLink
            page="home"
            locale={locale}
            className="v3-btn v3-btn-primary c-btn"
          >
            {hero.primaryCta}
          </BookingLink>
          <a
            href={`#${ids.engagements}`}
            className="v3-btn v3-btn-outline c-btn"
          >
            {hero.secondaryCta}
          </a>
        </div>
        <FallbackEmail />
      </div>
      <nav aria-label={contents.navLabel} className="c-split-side">
        <p className="c-label">{contents.label}</p>
        <ol className="v3-list-reset c-contents">
          {contents.items.map((item, i) => (
            <li key={item.number}>
              <a href={`#${contentsOrder[i]}`} className="c-contents-row">
                <span className="c-contents-num">{item.number}</span>
                <strong>{item.title}</strong>
                <span className="c-muted">{item.summary}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  );
}

function KeyFigures({ locale }: { locale: Locale }) {
  const { figures } = content(locale).home;
  return (
    <section aria-label={figures.label} className="c-figures">
      <ul className="v3-list-reset c-figures-grid">
        {figures.items.map((item) => (
          <li key={item.value} className="c-figure">
            <span className="c-figure-value">{item.value}</span>
            <span className="c-figure-label">{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Problem({ locale }: { locale: Locale }) {
  const { problem } = content(locale).home;
  return (
    <section
      id={ids.problem}
      aria-labelledby={`${ids.problem}-heading`}
      className="c-section c-split"
    >
      <div className="c-split-narrow">
        <SectionHeading id={ids.problem} number={problem.number}>
          {problem.heading}
        </SectionHeading>
        <p className="c-body-text">{problem.intro}</p>
      </div>
      <ul className="v3-list-reset c-split-wide c-stats">
        {problem.stats.map((stat) => (
          <li key={stat.value} className="c-stat">
            <span className="c-stat-value">{stat.value}</span>
            <span className="c-stat-claim">
              {stat.claim}
              <span className="c-source">{stat.source}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Practices({ locale }: { locale: Locale }) {
  const { practices } = content(locale).home;
  return (
    <section
      id={ids.practices}
      aria-labelledby={`${ids.practices}-heading`}
      className="c-section"
    >
      <SectionHeading id={ids.practices} number={practices.number}>
        {practices.heading}
      </SectionHeading>
      <ul className="v3-list-reset c-practices">
        {practices.items.map((item) => {
          const lead = item.practice === "A";
          return (
            <li
              key={item.practice}
              className={lead ? "c-practice c-inverse" : "c-practice"}
            >
              <p className={`c-label ${lead ? "c-accent-inverse" : "c-muted"}`}>
                {item.label}
              </p>
              <h3 className="c-h3">{item.title}</h3>
              <p className="c-practice-summary">{item.summary}</p>
              <ul className="c-bullets">
                {item.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Engagements({ locale }: { locale: Locale }) {
  const { engagements } = content(locale).home;
  const rows = landingEngagements(locale);
  const partner = partnerRateView(locale);
  const groups = ["startHere", "then"] as const;

  return (
    <section
      id={ids.engagements}
      aria-labelledby={`${ids.engagements}-heading`}
      className="c-section"
    >
      <div className="c-section-head">
        <div>
          <SectionHeading id={ids.engagements} number={engagements.number}>
            {engagements.heading}
          </SectionHeading>
        </div>
        <p className="c-note">{engagements.intro}</p>
      </div>
      <table
        className="c-engagements"
        aria-labelledby={`${ids.engagements}-heading`}
      >
        <thead>
          <tr>
            <th scope="col">{engagements.columns.engagement}</th>
            <th scope="col">{engagements.columns.duration}</th>
            <th scope="col">{engagements.columns.outcome}</th>
            <th scope="col" className="c-num">
              {engagements.columns.price}
            </th>
          </tr>
        </thead>
        {groups.map((group) => (
          <tbody key={group}>
            <tr className="c-group-row">
              <th scope="rowgroup" colSpan={4}>
                {engagements.groups[group]}
              </th>
            </tr>
            {rows
              .filter((row) => row.group === group)
              .map((row) => (
                <tr key={row.id} data-engagement={row.id}>
                  <th scope="row" className="c-engagement-name">
                    {row.name}
                    {row.partnerTag ? (
                      <span className="c-badge">{row.partnerTag}</span>
                    ) : null}
                  </th>
                  <td className="c-muted">{row.duration}</td>
                  <td className="c-outcome">{row.outcome}</td>
                  <td
                    className={
                      row.price === engagements.free
                        ? "c-num c-price v3-accent-text"
                        : "c-num c-price"
                    }
                  >
                    {row.price}
                  </td>
                </tr>
              ))}
          </tbody>
        ))}
      </table>
      <p className="c-note c-footnote">{engagements.footnote}</p>
      {partner ? (
        <details id={ids.partnerTerms} className="c-note c-partner-terms">
          <summary>{engagements.partnerTermsSummary}</summary>
          <ul>
            {partner.conditions.map((condition) => (
              <li key={condition}>{condition}</li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}

function Process({ locale }: { locale: Locale }) {
  const { process } = content(locale).home;
  return (
    <section
      id={ids.process}
      aria-labelledby={`${ids.process}-heading`}
      className="c-section"
    >
      <SectionHeading id={ids.process} number={process.number}>
        {process.heading}
      </SectionHeading>
      <ol className="v3-list-reset c-steps">
        {process.steps.map((step) => (
          <li key={step.number} className="c-step">
            <span className="c-step-num v3-accent-text">{step.number}</span>
            <span className="c-step-title">{step.title}</span>
            <span className="c-step-detail">{step.detail}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function TrackRecord({ locale }: { locale: Locale }) {
  const { trackRecord } = content(locale).home;
  const { caseStudy } = trackRecord;
  return (
    <section
      id={ids.trackRecord}
      aria-labelledby={`${ids.trackRecord}-heading`}
      className="c-section"
    >
      <div className="c-proof">
        <div className="c-proof-panel c-inverse">
          <SectionHeading
            id={ids.trackRecord}
            number={trackRecord.number}
            inverse
          >
            {trackRecord.heading}
          </SectionHeading>
          <p className="c-small">{trackRecord.intro}</p>
          <p className="c-label c-accent-inverse">{caseStudy.label}</p>
          <p className="c-small">{caseStudy.intro}</p>
          <ul className="v3-list-reset v3-chip-list c-chips">
            {caseStudy.stack.map((item) => (
              <li key={item} className="v3-chip">
                {item}
              </li>
            ))}
          </ul>
          <a href={caseStudy.repoUrl} className="c-repo-link c-accent-inverse">
            {caseStudy.repoLink}
          </a>
        </div>
        <dl className="c-credentials">
          {trackRecord.credentials.map((credential) => (
            <div key={credential.name} className="c-credential">
              <dt className="c-credential-name v3-accent-text">
                {credential.name}
              </dt>
              <dd>{credential.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Faq({ locale }: { locale: Locale }) {
  const { faq } = content(locale).home;
  return (
    <section
      id={ids.faq}
      aria-labelledby={`${ids.faq}-heading`}
      className="c-section c-split"
    >
      <div className="c-split-narrow">
        <SectionHeading id={ids.faq} number={faq.number}>
          {faq.heading}
        </SectionHeading>
      </div>
      <dl className="c-split-wide c-faq">
        {faq.items.map((item) => (
          <div key={item.question} className="c-faq-item">
            <dt>{item.question}</dt>
            <dd>{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Contact({ locale }: { locale: Locale }) {
  const { contact } = content(locale).home;
  const partner = partnerRateView(locale);
  const profile = (url: string) => url.replace(/^https:\/\//, "");
  return (
    <section
      id={ids.contact}
      aria-labelledby={`${ids.contact}-heading`}
      className="c-section c-split c-contact"
    >
      <div className="c-split-main">
        <SectionHeading id={ids.contact} number={contact.number}>
          {contact.heading.lead}
          <span className="v3-accent-text">{contact.heading.accent}</span>
        </SectionHeading>
        <p className="c-lede">{contact.intro}</p>
        {partner ? (
          <p className="c-partner-note">
            <strong>{contact.partnerNote.lead}</strong> {partner.contactNote}{" "}
            <a href={`#${ids.partnerTerms}`} className="v3-accent-text">
              {contact.partnerNote.termsLink}
            </a>
          </p>
        ) : null}
      </div>
      <div className="c-split-side c-contact-links">
        <BookingLink
          page="home"
          locale={locale}
          className="v3-btn v3-btn-primary c-btn"
        >
          {contact.bookCta}
        </BookingLink>
        <FallbackEmail />
        <a href={site.linkedin}>→ {profile(site.linkedin)}</a>
        <a href={site.github}>→ {profile(site.github)}</a>
      </div>
    </section>
  );
}
