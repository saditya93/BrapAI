import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { CodeBlock } from '../components/CodeBlock';

const OPEN_SOURCE_FEATURES = [
  'Core Python SDK (@session.guard, ActionBlocked, untrusted input tagging)',
  'Configured tool-call checks, human approvals, and operation-key duplicate detection',
  'Local MCP stdio gateway with brapai check --mcp import diagnostics',
  'SQLite WAL execution records with SHA-256 chain checks and secret redaction',
  'Read-only Recovery Inspector (brapai --db agent.db recovery --json) and improved local demo',
  'Apache 2.0 developer preview — no API key required',
];

const TEAMS_EXPLORING = [
  'Shared visibility across AI-assisted workflows',
  'Early feedback access as managed options are explored',
  'No pricing or public commitments announced yet',
];

export function PricingPage() {
  return (
    <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="max-w-2xl">
        <div className="text-xs font-medium text-[var(--text-secondary)]">
          Pricing · Open source core
        </div>
        <h1 className="mt-3 text-[clamp(2.1rem,4.2vw,3.2rem)] leading-[1.06] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
          Essential local protection stays free.
        </h1>
        <p className="mt-4 text-[15px] leading-[1.65] text-[var(--text-secondary)]">
          BrapAI&apos;s local Python runtime, MCP gateway, and execution history are open source
          under Apache 2.0. No paid plans are currently live.
        </p>
      </div>

      {/* 2-Column Hairline Plan Comparison */}
      <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--border-hairline)] lg:grid-cols-2">
        {/* Open Source */}
        <section className="flex flex-col justify-between bg-[var(--bg-primary)] p-7 sm:p-9">
          <div>
            <div className="text-xs font-medium text-[var(--text-secondary)]">Available now</div>
            <h2 className="mt-2 text-2xl font-medium tracking-[-0.025em] text-[var(--text-primary)]">
              Open Source
            </h2>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-mono text-4xl font-medium tracking-[-0.03em] text-[var(--text-primary)] tabular-nums">
                $0
              </span>
              <span className="text-sm text-[var(--text-secondary)]">Apache 2.0</span>
            </div>
            <p className="mt-3 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
              Everything you need to check tool calls, inspect history, and recover interrupted
              workflows locally on your machine.
            </p>

            <ul className="mt-7 space-y-3 border-t border-[var(--border-hairline)] pt-6 text-[13px] text-[var(--text-primary)]">
              {OPEN_SOURCE_FEATURES.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                    strokeWidth={1.7}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 space-y-4">
            <CodeBlock
              code={`pip install brapai==0.2.2\npython -m pip install "brapai[mcp]==0.2.2"\nbrapai check --mcp`}
              language="bash"
              filename="terminal"
            />
            <Link
              to="/docs"
              className="inline-flex h-10 w-full items-center justify-center rounded-full bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85"
            >
              Get started
            </Link>
          </div>
        </section>

        {/* Teams / Early Access */}
        <section className="flex flex-col justify-between bg-[var(--bg-secondary)]/55 p-7 sm:p-9">
          <div>
            <div className="text-xs font-medium text-[var(--text-secondary)]">Early access</div>
            <h2 className="mt-2 text-2xl font-medium tracking-[-0.025em] text-[var(--text-primary)]">
              Built for what comes next
            </h2>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-2xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                Waitlist open
              </span>
            </div>
            <p className="mt-3 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
              We&apos;re exploring new ways for teams to understand, manage and coordinate
              AI-powered workflows. Join the waitlist to share feedback and receive updates.
            </p>

            <ul className="mt-7 space-y-3 border-t border-[var(--border-hairline)] pt-6 text-[13px] text-[var(--text-secondary)]">
              {TEAMS_EXPLORING.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.7} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <Link
              to="/#early-access"
              state={{ openWaitlist: true }}
              className="group inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-primary)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-solid)] hover:border-[var(--accent-solid)] hover:text-[var(--accent-contrast)]"
            >
              <span>Join the waitlist</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={1.6}
              />
            </Link>
          </div>
        </section>
      </div>

      {/* Honest Scope Note */}
      <div className="mt-10 flex flex-col gap-2 border-t border-[var(--border-hairline)] pt-6 text-xs leading-[1.6] text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
        <span>
          BrapAI does not publish pricing or future commercial terms until formally announced.
        </span>
        <Link
          to="/security"
          className="font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70 whitespace-nowrap"
        >
          Read security &amp; limitations
        </Link>
      </div>
    </div>
  );
}
