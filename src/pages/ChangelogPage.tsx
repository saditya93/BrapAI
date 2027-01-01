import React from 'react';
import { CHANGELOG_RELEASES } from '../data/siteData';

export function ChangelogPage() {
  return (
    <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="max-w-2xl">
        <div className="text-xs font-medium text-[var(--text-secondary)]">
          Release history · Developer preview
        </div>
        <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] leading-[1.08] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
          Changelog
        </h1>
        <p className="mt-4 text-[15px] leading-[1.6] text-[var(--text-secondary)]">
          Public version notes for BrapAI. Version v0.2.2 is published on{' '}
          <a
            href="https://pypi.org/project/brapai/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--text-primary)]"
          >
            PyPI
          </a>{' '}
          and{' '}
          <a
            href="https://github.com/BrapAi/brapai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--text-primary)]"
          >
            GitHub
          </a>{' '}
          under Apache 2.0 as a developer preview. It does not guarantee exactly-once external
          execution or act as a sandbox.
        </p>
      </div>

      <div className="mt-14 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
        {CHANGELOG_RELEASES.map((release) => (
          <section
            key={release.version}
            className="grid grid-cols-1 gap-6 py-10 md:grid-cols-12 md:gap-8"
          >
            <div className="md:col-span-4">
              <div className="font-mono text-2xl font-medium tracking-[-0.03em] text-[var(--text-primary)] tabular-nums">
                {release.version}
              </div>
              <div className="mt-1 text-xs text-[var(--text-secondary)]">{release.label}</div>
            </div>

            <div className="md:col-span-8">
              <p className="text-[15px] leading-[1.6] text-[var(--text-primary)]">
                {release.summary}
              </p>
              <ul className="mt-5 space-y-2.5 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                {release.items.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--text-secondary)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
