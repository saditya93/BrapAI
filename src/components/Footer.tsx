import React from 'react';
import { Link } from 'react-router-dom';
import { openCookieSettings } from './CookieConsent';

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
              Open-source Python runtime and local MCP gateway · v0.2.2 · Developer preview
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-10 gap-y-8 text-xs sm:grid-cols-4">
            <div className="flex flex-col gap-2.5">
              <span className="font-medium text-[var(--text-primary)]">Product</span>
              <Link to="/integrations" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Integrations
              </Link>
              <Link to="/pricing" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Pricing
              </Link>
              <Link to="/playground" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Playground
              </Link>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="font-medium text-[var(--text-primary)]">Developers</span>
              <Link to="/docs" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Documentation
              </Link>
              <Link to="/blog" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Blog
              </Link>
              <a
                href="https://github.com/BrapAi/brapai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                GitHub
              </a>
              <a
                href="https://pypi.org/project/brapai/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                PyPI
              </a>
              <Link to="/changelog" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Changelog
              </Link>
              <a
                href="https://registry.modelcontextprotocol.io/v0.1/servers/io.github.BrapAi%2Fbrapai/versions/0.2.1"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                MCP Registry (v0.2.1)
              </a>
              <a
                href="https://marketplace.visualstudio.com/items?itemName=BrapAI.brapai&ssr=false#overview"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                VS Code Extension
              </a>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="font-medium text-[var(--text-primary)]">Company</span>
              <Link to="/about" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                About
              </Link>
              <Link to="/support" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Support
              </Link>
              <Link to="/contact" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Contact
              </Link>
              <Link to="/security" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Security
              </Link>
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="font-medium text-[var(--text-primary)]">Legal</span>
              <Link to="/privacy" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Privacy
              </Link>
              <Link to="/terms" className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]">
                Terms
              </Link>
              <a
                href="https://opensource.org/licenses/Apache-2.0"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                License
              </a>
              <button
                type="button"
                onClick={openCookieSettings}
                className="w-fit text-left text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
              >
                Cookie settings
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} BrapAI · Apache 2.0 License</span>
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
