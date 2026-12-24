import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

interface LegalDocumentLayoutProps {
  kicker: string;
  title: string;
  summary: string;
  updatedLabel: string;
  sections: LegalSection[];
}

export function LegalDocumentLayout({
  kicker,
  title,
  summary,
  updatedLabel,
  sections,
}: LegalDocumentLayoutProps) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '');

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    for (const section of sections) {
      const el = document.getElementById(section.id);
      if (!el || typeof IntersectionObserver === 'undefined') continue;
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setActiveId(section.id);
          }
        },
        { rootMargin: '-20% 0px -65% 0px' }
      );
      obs.observe(el);
      observers.push(obs);
    }
    return () => observers.forEach((o) => o.disconnect());
  }, [sections]);

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-14 sm:px-8 sm:py-20">
      <div className="border-b border-[var(--border-hairline)] pb-10">
        <div className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
          <img
            src="/assets/aistudio/brapai-logo-v2-hd.png"
            alt="BrapAI"
            referrerPolicy="no-referrer"
            className="h-4 w-auto object-contain invert dark:invert-0 select-none"
          />
          <span>{kicker}</span>
          <span aria-hidden="true">·</span>
          <span>{updatedLabel}</span>
        </div>

        <h1 className="mt-4 text-[clamp(2rem,4vw,3rem)] leading-[1.08] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
          {title}
        </h1>
        <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.65] text-[var(--text-secondary)]">
          {summary}
        </p>
      </div>

      {/* Mobile inline TOC */}
      <nav
        aria-label="Table of contents"
        className="mt-8 border-b border-[var(--border-hairline)] pb-6 lg:hidden"
      >
        <div className="text-xs font-medium text-[var(--text-secondary)]">On this page</div>
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="text-[13px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                {section.heading}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Desktop Sticky Table of Contents */}
        <aside className="hidden lg:col-span-3 lg:block">
          <nav aria-label="Table of contents" className="sticky top-24 space-y-1">
            <div className="mb-3 text-xs font-medium text-[var(--text-secondary)]">
              On this page
            </div>
            {sections.map((section) => {
              const active = activeId === section.id;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className={`block py-1.5 text-[13px] transition-colors ${
                    active
                      ? 'font-medium text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {section.heading}
                </a>
              );
            })}
          </nav>
        </aside>

        {/* Main Document Body */}
        <article className="max-w-[68ch] space-y-10 lg:col-span-9">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 space-y-3 border-b border-[var(--border-hairline)] pb-10 last:border-b-0 last:pb-0"
            >
              <h2 className="text-xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, idx) => (
                <p key={idx} className="text-[15px] leading-[1.7] text-[var(--text-secondary)]">
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="space-y-2 pt-1 pl-5 list-disc text-[14px] leading-[1.65] text-[var(--text-secondary)]">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <div className="flex flex-wrap items-center gap-6 border-t border-[var(--border-hairline)] pt-8 text-xs text-[var(--text-secondary)]">
            <Link to="/privacy" className="hover:text-[var(--text-primary)] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[var(--text-primary)] transition-colors">
              Terms of Service
            </Link>
            <Link to="/security" className="hover:text-[var(--text-primary)] transition-colors">
              Security
            </Link>
            <Link to="/support" className="hover:text-[var(--text-primary)] transition-colors">
              Support
            </Link>
            <Link to="/contact" className="hover:text-[var(--text-primary)] transition-colors">
              Contact
            </Link>
            <a
              href="mailto:adityaaconnecti@gmail.com"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              adityaaconnecti@gmail.com
            </a>
            <a
              href="https://github.com/BrapAi/brapai/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              GitHub Issues
            </a>
          </div>
        </article>
      </div>
    </div>
  );
}
