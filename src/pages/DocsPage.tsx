import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Menu, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DOC_PAGES } from '../data/siteData';
import { CodeBlock } from '../components/CodeBlock';
import { McpDocsPanel } from '../components/McpDocsPanel';
import { CliReferencePanel } from '../components/CliReferencePanel';
import { MetadataExplorerPanel } from '../components/MetadataExplorerPanel';

const SECTIONS: Array<'Getting started' | 'Core concepts' | 'Integrations' | 'Reference'> = [
  'Getting started',
  'Core concepts',
  'Integrations',
  'Reference',
];

export function DocsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = searchParams.get('page');
  const validInitial = DOC_PAGES.some((p) => p.id === initialPage)
    ? (initialPage as string)
    : DOC_PAGES[0].id;

  const [activeId, setActiveId] = useState(validInitial);
  const [query, setQuery] = useState('');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [codeMode, setCodeMode] = useState<'cli' | 'python'>('cli');
  const [os, setOs] = useState<'unix' | 'windows'>('unix');
  const paletteInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const paramPage = searchParams.get('page');
    if (paramPage && DOC_PAGES.some((p) => p.id === paramPage) && paramPage !== activeId) {
      setActiveId(paramPage);
    }
  }, [searchParams, activeId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (paletteOpen) {
      setTimeout(() => paletteInputRef.current?.focus(), 40);
    }
  }, [paletteOpen]);

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DOC_PAGES;
    return DOC_PAGES.filter(
      (page) =>
        page.title.toLowerCase().includes(q) ||
        page.shortTitle.toLowerCase().includes(q) ||
        page.summary.toLowerCase().includes(q) ||
        page.section.toLowerCase().includes(q) ||
        page.paragraphs.some((p) => p.toLowerCase().includes(q))
    );
  }, [query]);

  const activeIndex = DOC_PAGES.findIndex((p) => p.id === activeId);
  const activeDoc = DOC_PAGES[activeIndex] || DOC_PAGES[0];
  const prevDoc = activeIndex > 0 ? DOC_PAGES[activeIndex - 1] : null;
  const nextDoc = activeIndex < DOC_PAGES.length - 1 ? DOC_PAGES[activeIndex + 1] : null;

  const isMcpDoc = activeDoc.id === 'mcp-clients';
  const isCliDoc = activeDoc.id === 'cli-reference';
  const isMetadataDoc = activeDoc.id === 'agent-readable';
  const isWideDoc = isMcpDoc || isCliDoc || isMetadataDoc;

  const selectDoc = (id: string) => {
    setActiveId(id);
    setSearchParams(id === DOC_PAGES[0].id ? {} : { page: id }, { replace: true });
    setMobileNavOpen(false);
    setPaletteOpen(false);
    setQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderSidebarList = () => (
    <nav aria-label="Documentation sections" className="space-y-6">
      {SECTIONS.map((section) => {
        const items = DOC_PAGES.filter((p) => p.section === section);
        return (
          <div key={section}>
            <div className="mb-2 px-3 text-xs font-medium text-[var(--text-secondary)]">
              {section}
            </div>
            <div className="space-y-0.5">
              {items.map((item) => {
                const isActive = item.id === activeDoc.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectDoc(item.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-[var(--bg-interactive)] font-medium text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{item.shortTitle}</span>
                    {item.id === 'mcp-clients' && (
                      <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                        MCP
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-10 sm:px-8 sm:py-14">
      {/* Mobile sidebar toggle + search trigger */}
      <div className="mb-8 flex items-center gap-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-3.5 text-sm font-medium text-[var(--text-primary)] cursor-pointer"
        >
          <Menu className="h-4 w-4" strokeWidth={1.5} />
          <span>Menu</span>
        </button>
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-3.5 text-left text-sm text-[var(--text-secondary)] cursor-pointer"
        >
          <Search className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          <span className="truncate">Search docs...</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 space-y-6">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex h-9 w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-3 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Search docs</span>
              </span>
              <kbd className="font-mono text-[11px] text-[var(--text-secondary)]">⌘K</kbd>
            </button>

            {renderSidebarList()}
          </div>
        </aside>

        {/* Main Article Content */}
        <article className={`lg:col-span-9 ${isWideDoc ? 'max-w-none' : 'lg:max-w-[740px]'}`}>
          <div className="text-xs text-[var(--text-secondary)]">
            {activeDoc.section} · v0.2.2 · Developer preview
          </div>
          <h1 className="mt-2 text-[clamp(1.9rem,3.6vw,2.6rem)] leading-[1.1] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
            {activeDoc.title}
          </h1>
          <p className="mt-3 text-[16px] leading-[1.6] text-[var(--text-secondary)]">
            {activeDoc.summary}
          </p>

          <div className="mt-8 space-y-5 border-t border-[var(--border-hairline)] pt-8">
            {activeDoc.paragraphs.map((paragraph, i) => (
              <p
                key={i}
                className="text-[15px] leading-[1.7] text-[var(--text-primary)]"
              >
                {paragraph}
              </p>
            ))}
          </div>

          {isMcpDoc ? (
            <div className="mt-10">
              <McpDocsPanel />
            </div>
          ) : isCliDoc ? (
            <div className="mt-8">
              <CliReferencePanel />
            </div>
          ) : isMetadataDoc ? (
            <div className="mt-8">
              <MetadataExplorerPanel />
            </div>
          ) : (
            activeDoc.code && (
              <div className="mt-8 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-1">
                    <button
                      type="button"
                      onClick={() => setCodeMode('cli')}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        codeMode === 'cli'
                          ? 'bg-[var(--bg-primary)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      CLI
                    </button>
                    <button
                      type="button"
                      onClick={() => setCodeMode('python')}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        codeMode === 'python'
                          ? 'bg-[var(--bg-primary)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      Python
                    </button>
                  </div>

                  {codeMode === 'cli' && activeDoc.code.windowsCli && (
                    <div className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-1">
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
                  )}
                </div>

                <CodeBlock
                  code={
                    codeMode === 'cli'
                      ? os === 'windows' && activeDoc.code.windowsCli
                        ? activeDoc.code.windowsCli
                        : activeDoc.code.cli
                      : activeDoc.code.python
                  }
                  language={codeMode === 'cli' ? activeDoc.code.cliLang : activeDoc.code.pythonLang}
                  filename={
                    codeMode === 'cli'
                      ? `${activeDoc.code.filename}.sh`
                      : `${activeDoc.code.filename}.py`
                  }
                />
              </div>
            )
          )}

          {activeDoc.id === 'recovery' && (
            <section className="mt-10 border-t border-[var(--border-hairline)] pt-8">
              <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                Synthetic receiver-evidence examples
              </h2>
              <p className="mt-2 max-w-[64ch] text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                External writes can succeed even when a receipt is lost. BrapAI v0.2.2 includes
                synthetic crash-boundary examples covering three common readback cases:
              </p>
              <div className="mt-5 divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)]">
                {[
                  {
                    caseName: 'Paginated readback',
                    detail:
                      'A committed effect may sit past page 1 of a receiver listing. Checking only the first page can falsely look absent and trigger a duplicate retry.',
                  },
                  {
                    caseName: 'Incomplete readback',
                    detail:
                      'Partial or timed-out status responses cannot prove an external write failed. Keep the step uncertain until readback completes.',
                  },
                  {
                    caseName: 'Conflicting readback',
                    detail:
                      'Eventual consistency or mismatched records across replicas require human review rather than automatic resolution.',
                  },
                ].map((row) => (
                  <div
                    key={row.caseName}
                    className="grid grid-cols-1 gap-1.5 px-5 py-4 text-[13.5px] sm:grid-cols-12 sm:gap-6"
                  >
                    <span className="font-medium text-[var(--text-primary)] sm:col-span-4">
                      {row.caseName}
                    </span>
                    <span className="leading-[1.6] text-[var(--text-secondary)] sm:col-span-8">
                      {row.detail}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeDoc.callouts && (
            <div className="mt-8 space-y-4">
              {activeDoc.callouts.map((c) => (
                <div
                  key={c.title}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-5"
                >
                  <div className="text-xs font-medium text-[var(--text-primary)]">{c.title}</div>
                  <p className="mt-1.5 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                    {c.body}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Previous / Next Navigation */}
          <div className="mt-14 grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-8 sm:grid-cols-2">
            {prevDoc ? (
              <button
                type="button"
                onClick={() => selectDoc(prevDoc.id)}
                className="flex flex-col items-start rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-4 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
              >
                <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                  <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Previous
                </span>
                <span className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                  {prevDoc.shortTitle}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextDoc && (
              <button
                type="button"
                onClick={() => selectDoc(nextDoc.id)}
                className="flex flex-col items-end rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-4 text-right transition-colors hover:border-[var(--border-strong)] cursor-pointer"
              >
                <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                  Next
                  <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </span>
                <span className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                  {nextDoc.shortTitle}
                </span>
              </button>
            )}
          </div>
        </article>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-black/50 lg:hidden"
            onClick={() => setMobileNavOpen(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-72 overflow-y-auto border-r border-[var(--border-hairline)] bg-[var(--bg-primary)] p-5"
            >
              <div className="mb-6 flex items-center justify-between">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Documentation
                </span>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close documentation menu"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-interactive)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>
              {renderSidebarList()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ctrl+K / Cmd+K Instant Search Modal */}
      <AnimatePresence>
        {paletteOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-24 backdrop-blur-[2px]"
            onClick={() => setPaletteOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Search documentation"
              initial={{ opacity: 0, scale: 0.98, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -8 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] shadow-xl"
            >
              <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
                <Search className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" strokeWidth={1.5} />
                <input
                  ref={paletteInputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search documentation..."
                  className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setPaletteOpen(false)}
                  className="rounded-md px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)] hover:bg-[var(--bg-interactive)] cursor-pointer"
                >
                  Esc
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto p-2">
                {filteredPages.length === 0 ? (
                  <div className="px-3 py-8 text-center text-xs text-[var(--text-secondary)]">
                    No matching documentation pages.
                  </div>
                ) : (
                  filteredPages.map((page) => (
                    <button
                      key={page.id}
                      type="button"
                      onClick={() => selectDoc(page.id)}
                      className="flex w-full flex-col rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[var(--bg-interactive)] cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-[var(--text-primary)]">
                          {page.title}
                        </span>
                        <span className="text-[11px] text-[var(--text-secondary)]">
                          {page.section}
                        </span>
                      </div>
                      <span className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                        {page.summary}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
