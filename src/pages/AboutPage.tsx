import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="max-w-2xl space-y-6">
        <div className="text-xs font-medium text-[var(--text-secondary)]">About BrapAI</div>
        <h1 className="text-[clamp(2rem,4vw,3.1rem)] leading-[1.08] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
          Wherever artificial intelligence takes action, BrapAI provides the infrastructure behind
          it.
        </h1>
        <p className="text-[15px] leading-[1.7] text-[var(--text-secondary)]">
          BrapAI is an independent open-source Python runtime and local MCP gateway licensed under
          Apache 2.0. It helps developers check tool calls, review execution history, and recover
          interrupted workflows locally.
        </p>
        <p className="text-[15px] leading-[1.7] text-[var(--text-secondary)]">
          BrapAI keeps essential local safety controls free and transparent. It does not claim
          official partnerships with third-party AI vendors or replace human review for sensitive
          actions.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-4">
          <Link
            to="/docs"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85"
          >
            <span>Read documentation</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
          </Link>
          <a
            href="https://github.com/BrapAi/brapai"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-1 rounded-full border border-[var(--border-hairline)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
          >
            <span>Explore GitHub</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
          </a>
          <a
            href="https://www.linkedin.com/in/s-prudhvi-aditya/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-1 rounded-full border border-[var(--border-hairline)] px-5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <span>Founder on LinkedIn</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
          </a>
        </div>
      </div>
    </div>
  );
}
