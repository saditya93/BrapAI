import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

export function ContactPage() {
  return (
    <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="max-w-2xl">
        <div className="text-xs font-medium text-[var(--text-secondary)]">Contact</div>
        <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] leading-[1.08] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
          Get in touch.
        </h1>
        <p className="mt-4 text-[15px] leading-[1.65] text-[var(--text-secondary)]">
          Use the public channels below for bug reports, technical questions, security notes, or
          early access updates.
        </p>

        <div className="mt-10 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
          <div className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                Email &amp; privacy requests
              </h2>
              <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                Direct email for support, general inquiries, and waitlist deletion requests.
              </p>
            </div>
            <a
              href="mailto:adityaaconnecti@gmail.com"
              className="inline-flex items-center gap-1 font-mono text-[13px] font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70 whitespace-nowrap shrink-0"
            >
              <span>adityaaconnecti@gmail.com</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </a>
          </div>

          <div className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                Support &amp; troubleshooting
              </h2>
              <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                Installation checks, redacted diagnostics, and answers to common questions.
              </p>
            </div>
            <Link
              to="/support"
              className="inline-flex items-center gap-1 text-sm font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70 whitespace-nowrap shrink-0"
            >
              <span>Support page</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                Issues &amp; feedback
              </h2>
              <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                Report bugs, request integration checks, or discuss documentation on GitHub.
              </p>
            </div>
            <a
              href="https://github.com/BrapAi/brapai/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70 whitespace-nowrap shrink-0"
            >
              <span>GitHub Issues</span>
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </a>
          </div>

          <div className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                Security &amp; boundaries
              </h2>
              <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                Review BrapAI&apos;s permission model, local storage notes, and reporting scope.
              </p>
            </div>
            <Link
              to="/security"
              className="inline-flex items-center gap-1 text-sm font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70 whitespace-nowrap shrink-0"
            >
              <span>Security page</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>

          <div className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">
                Team early access
              </h2>
              <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                Leave your email and preferred AI tool to hear about future workflow options.
              </p>
            </div>
            <Link
              to="/#early-access"
              state={{ openWaitlist: true }}
              className="inline-flex items-center gap-1 text-sm font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70 whitespace-nowrap shrink-0"
            >
              <span>Join the waitlist</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
