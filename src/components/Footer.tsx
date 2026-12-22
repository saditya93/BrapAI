import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-primary)]">
      <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-[-0.02em] text-[var(--text-primary)]"
            >
              <img
                src="/assets/aistudio/brapai-logo-v2-hd.png"
                alt="BrapAI logo"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-4 w-auto object-contain invert dark:invert-0 select-none"
              />
              <span className="font-brand text-[15px] tracking-[0.04em]">BrapAI</span>
            </Link>
            <p className="text-xs text-[var(--text-secondary)]">
              Open-source Python runtime and local MCP gateway · v0.2.1 preview
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-6 text-xs">
            <div className="flex flex-col gap-2.5">
              <span className="font-medium text-[var(--text-primary)]">Product</span>
              <Link to="/docs" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Documentation
              </Link>
              <Link to="/integrations" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Integrations
              </Link>
              <Link to="/playground" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Playground
              </Link>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="font-medium text-[var(--text-primary)]">Resources</span>
              <Link to="/changelog" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Changelog
              </Link>
              <Link to="/security" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Security
              </Link>
              <a
                href="https://github.com/BrapAi/brapai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                GitHub
              </a>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="font-medium text-[var(--text-primary)]">Metadata</span>
              <a href="/llms.txt" className="font-mono text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                llms.txt
              </a>
              <a href="/install.json" className="font-mono text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                install.json
              </a>
              <a href="/mcp.json" className="font-mono text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                mcp.json
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <span>Apache 2.0 License</span>
          <span>Local simulation in browser · Never accesses user files</span>
        </div>
      </div>

      {/* Oversized Footer Company Wordmark */}
      <div className="overflow-hidden pt-4">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
          <Link
            to="/"
            aria-label="BrapAI home"
            className="flex items-center justify-center gap-[0.18em] leading-none text-[clamp(3.4rem,16vw,13.5rem)] select-none transition-opacity duration-200 hover:opacity-90"
          >
            <img
              src="/assets/aistudio/brapai-logo-v2-hd.png"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-[0.72em] w-auto shrink-0 object-contain invert dark:invert-0"
            />
            <span className="font-brand whitespace-nowrap bg-gradient-to-b from-[var(--text-primary)] via-[var(--text-primary)] to-[var(--text-secondary)]/30 bg-clip-text text-transparent pb-[0.04em] tracking-[0.02em]">
              BrapAI
            </span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
