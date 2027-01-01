import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { INSTALL_TABS, type InstallTabId } from '../data/siteData';
import { CodeBlock } from './CodeBlock';

export function InstallTabsSection() {
  const [activeId, setActiveId] = useState<InstallTabId>('mcp');
  const [os, setOs] = useState<'unix' | 'windows'>('unix');

  const current = INSTALL_TABS.find((t) => t.id === activeId) || INSTALL_TABS[0];

  return (
    <section id="get-started" className="border-t border-[var(--border-hairline)]">
      <div className="mx-auto max-w-[1160px] px-5 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-[760px]">
          <div className="text-center">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.12] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
              A few commands to get started.
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[var(--text-secondary)]">
              Install v0.2.2 (developer preview) from PyPI for Python &gt;=3.10. No automatic host
              edits.
            </p>
          </div>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Installation methods"
              className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-2xl bg-[var(--bg-secondary)] p-1 border border-[var(--border-hairline)] sm:flex-nowrap sm:rounded-full"
            >
              {INSTALL_TABS.map((tab) => {
                const active = tab.id === activeId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveId(tab.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-1 self-start rounded-full border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-1 sm:self-auto">
              <button
                type="button"
                onClick={() => setOs('unix')}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  os === 'unix'
                    ? 'bg-[var(--bg-primary)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                macOS / Linux
              </button>
              <button
                type="button"
                onClick={() => setOs('windows')}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  os === 'windows'
                    ? 'bg-[var(--bg-primary)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Windows
              </button>
            </div>
          </div>

          <div className="mt-4">
            <CodeBlock
              code={current.code[os]}
              language={current.language}
              filename={current.filename}
            />
          </div>

          <div className="mt-4 flex flex-col gap-3 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
            <span>{current.note}</span>
            {activeId === 'vscode' ? (
              <a
                href="https://marketplace.visualstudio.com/items?itemName=BrapAI.brapai&ssr=false#overview"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70 whitespace-nowrap shrink-0"
              >
                <span>Download in VS Code</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
            ) : (
              <Link
                to={activeId === 'mcp' ? '/docs?page=mcp-clients' : '/docs'}
                className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70 whitespace-nowrap shrink-0"
              >
                <span>{activeId === 'mcp' ? 'Interactive MCP guide' : 'Installation docs'}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
