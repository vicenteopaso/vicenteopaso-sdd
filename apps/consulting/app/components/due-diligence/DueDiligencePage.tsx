import { type Locale, localizedPath } from "@opaso/i18n";
import { PageContents } from "@opaso/ui";
import type { Route } from "next";
import Link from "next/link";

import { BookingLink } from "@/app/components/BookingLink";
import { FallbackEmail, SectionHeading } from "@/app/components/sections";
import { content, dueDiligenceView } from "@/content";
import { landingSectionIds } from "@/lib/landing";

/** The page's section ids, for its headings and their labels. */
export const dueDiligenceSectionIds = {
  covers: "covers",
  outOfScope: "out-of-scope",
  process: "how-it-works",
  price: "price",
  faq: "faq",
  contact: "contact",
} as const;

const ids = dueDiligenceSectionIds;

/**
 * The due diligence page for investors (DD-02 in
 * docs/specs/consulting-packages/spec.md): hero, what the memo covers, out
 * of scope, how it works, price, FAQ and contact, on the landing page's
 * section styles. The header and footer come from the layout.
 */
export function DueDiligencePage({ locale }: { locale: Locale }) {
  const copy = content(locale).dueDiligence;
  const view = dueDiligenceView(locale);
  const back = `${localizedPath(locale)}#${landingSectionIds.engagements}`;

  return (
    <div className="c-landing">
      <PageContents
        after="hero-heading"
        sections={[
          { id: ids.covers, title: copy.covers.heading },
          { id: ids.outOfScope, title: copy.outOfScope.heading },
          { id: ids.process, title: copy.process.heading },
          { id: ids.price, title: copy.price.heading },
          { id: ids.faq, title: copy.faq.heading },
          {
            id: ids.contact,
            title:
              `${copy.contact.heading.lead} ${copy.contact.heading.accent}`.trim(),
          },
        ]}
      />
      <section className="v3-hero-section" aria-labelledby="hero-heading">
        <p className="v3-hero-label">{copy.hero.eyebrow}</p>
        <h1 id="hero-heading" className="v3-hero-h1">
          {copy.hero.heading.lead}
          <span className="v3-accent-text c-heading-accent">
            {copy.hero.heading.accent}
          </span>
        </h1>
        <p className="v3-hero-sub">{copy.hero.intro}</p>
        <div className="v3-hero-ctas c-hero-ctas">
          <BookingLink
            page="dueDiligence"
            locale={locale}
            className="v3-btn v3-btn-primary"
          >
            {copy.hero.primaryCta}
          </BookingLink>
          <Link href={back as Route} className="v3-btn v3-btn-outline">
            {copy.hero.backLink}
          </Link>
        </div>
        <FallbackEmail />
      </section>

      <section
        id={ids.covers}
        aria-labelledby={`${ids.covers}-heading`}
        className="c-section c-split"
      >
        <div className="c-split-narrow">
          <SectionHeading id={ids.covers} number={copy.covers.number}>
            {copy.covers.heading}
          </SectionHeading>
          <p className="c-body-text">{copy.covers.intro}</p>
        </div>
        <dl className="c-split-wide c-faq">
          {copy.covers.items.map((item) => (
            <div key={item.title} className="c-faq-item">
              <dt>{item.title}</dt>
              <dd>{item.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section
        id={ids.outOfScope}
        aria-labelledby={`${ids.outOfScope}-heading`}
        className="c-section c-split"
      >
        <div className="c-split-narrow">
          <SectionHeading id={ids.outOfScope} number={copy.outOfScope.number}>
            {copy.outOfScope.heading}
          </SectionHeading>
        </div>
        <div className="c-split-wide">
          <ul className="c-bullets">
            {copy.outOfScope.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="c-note">{copy.outOfScope.note}</p>
        </div>
      </section>

      <section
        id={ids.process}
        aria-labelledby={`${ids.process}-heading`}
        className="c-section"
      >
        <SectionHeading id={ids.process} number={copy.process.number}>
          {copy.process.heading}
        </SectionHeading>
        <ol className="v3-list-reset c-steps">
          {copy.process.steps.map((step) => (
            <li key={step.number} className="c-step">
              <span className="c-step-num v3-accent-text">{step.number}</span>
              <span className="c-step-title">{step.title}</span>
              <span className="c-step-detail">{step.detail}</span>
            </li>
          ))}
        </ol>
      </section>

      <section
        id={ids.price}
        aria-labelledby={`${ids.price}-heading`}
        className="c-section c-split"
      >
        <div className="c-split-narrow">
          <SectionHeading id={ids.price} number={copy.price.number}>
            {copy.price.heading}
          </SectionHeading>
        </div>
        <div className="c-split-wide">
          <p className="c-price-value" data-price="tech-due-diligence">
            {view.price}
          </p>
          <p className="c-body-text">{copy.price.detail}</p>
          <p className="c-note">{copy.price.payment}</p>
        </div>
      </section>

      <section
        id={ids.faq}
        aria-labelledby={`${ids.faq}-heading`}
        className="c-section c-split"
      >
        <div className="c-split-narrow">
          <SectionHeading id={ids.faq} number={copy.faq.number}>
            {copy.faq.heading}
          </SectionHeading>
        </div>
        <dl className="c-split-wide c-faq">
          {copy.faq.items.map((item) => (
            <div key={item.question} className="c-faq-item">
              <dt>{item.question}</dt>
              <dd>{item.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section
        id={ids.contact}
        aria-labelledby={`${ids.contact}-heading`}
        className="c-section c-split c-contact"
      >
        <div className="c-split-main">
          <SectionHeading id={ids.contact} number={copy.contact.number}>
            {copy.contact.heading.lead}
            <span className="v3-accent-text">
              {copy.contact.heading.accent}
            </span>
          </SectionHeading>
          <p className="c-lede">{copy.contact.intro}</p>
        </div>
        <div className="c-split-side c-contact-links">
          <BookingLink
            page="dueDiligence"
            locale={locale}
            className="v3-btn v3-btn-primary c-btn"
          >
            {copy.contact.bookCta}
          </BookingLink>
          <FallbackEmail />
        </div>
      </section>
    </div>
  );
}
