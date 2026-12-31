import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
const EP01_COVER_SRC = '/assets/aistudio/the-missing-receipt-cover.jpg';

const TAGS = ['AI Agents', 'Python', 'MCP', 'Crash Recovery', 'Open Source'];

export function BlogPage() {
  return (
    <div className="bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-24">
        {/* Series Header */}
        <header className="max-w-[60ch]">
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            Blog · Series
          </div>
          <h1 className="mt-3 text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.06] font-medium tracking-[-0.035em] text-[var(--text-primary)]">
            The Agent Files
          </h1>
          <p className="mt-4 text-[16px] leading-[1.65] text-[var(--text-secondary)]">
            Short engineering dispatches on what happens when AI agents touch real systems — crash
            recovery, uncertain writes, policy boundaries, and reproducible local demos.
          </p>
        </header>

        {/* Featured Episode 01 */}
        <article className="mt-14 border-t border-[var(--border-hairline)] pt-12">
          <Link
            to="/blog/the-missing-receipt"
            className="group grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
          >
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-white lg:col-span-7">
              <img
                src={EP01_COVER_SRC}
                alt="BrapAI v0.2.1 terminal showing resumed at step 23, 0 lost, 0 duplicated, and blocked hidden email action"
                referrerPolicy="no-referrer"
                className="h-full w-full bg-white object-contain transition-transform duration-300 group-hover:scale-[1.015]"
              />
            </div>

            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span className="font-mono font-medium text-[var(--text-primary)]">
                  Episode 01
                </span>
                <span aria-hidden="true">·</span>
                <span>The Agent Files</span>
              </div>

              <h2 className="mt-3 text-[clamp(1.65rem,2.8vw,2.25rem)] leading-[1.12] font-medium tracking-[-0.03em] text-[var(--text-primary)] transition-opacity group-hover:opacity-80">
                The Missing Receipt
              </h2>

              <p className="mt-3 text-[15px] leading-[1.65] text-[var(--text-secondary)]">
                What happens when an AI agent loses the response to its last action? Explore
                uncertain writes, crash recovery, and BrapAI&apos;s reproducible Python demo.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-secondary)]">
                {TAGS.map((tag, idx) => (
                  <React.Fragment key={tag}>
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <span>{tag}</span>
                  </React.Fragment>
                ))}
              </div>

              <div className="mt-7 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)]">
                <span>Read episode</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={1.6}
                />
              </div>
            </div>
          </Link>
        </article>

        {/* Upcoming Episode 02 teaser */}
        <section className="mt-16 border-t border-[var(--border-hairline)] pt-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <div className="font-mono text-xs text-[var(--text-secondary)]">
                Episode 02 · Coming next
              </div>
              <h3 className="mt-1.5 text-[20px] font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                Four Agents. One Action.
              </h3>
              <p className="mt-1.5 max-w-[56ch] text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                Four agents wake up simultaneously. Every one wants to perform the same action.
                Only one should succeed.
              </p>
            </div>
            <Link
              to="/blog/the-missing-receipt"
              className="text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
            >
              Start with Episode 01
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
