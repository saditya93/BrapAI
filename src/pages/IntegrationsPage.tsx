import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Search, X } from 'lucide-react';
import {
  CLIENT_INTEGRATIONS,
  VSCODE_MARKETPLACE_URL,
  type ClientIntegration,
  type VerificationTier,
} from '../data/siteData';
import { IntegrationLogo } from '../components/IntegrationLogo';
import { CodeBlock } from '../components/CodeBlock';

const FILTERS: Array<'All' | VerificationTier> = [
  'All',
  'Configuration support',
  'Connection testing',
  'Direct tool execution testing',
  'Under evaluation',
];

const TIER_META: Record<
  VerificationTier,
  { dot: string; shortLabel: string; description: string }
> = {
  'Direct tool execution testing': {
    dot: 'bg-emerald-500',
    shortLabel: 'Direct tool execution testing',
    description:
      'Verified direct tool execution checks across Codex and Python SDK harness frameworks.',
  },
  'Connection testing': {
    dot: 'bg-sky-500',
    shortLabel: 'Connection testing',
    description:
      'Verified local MCP stdio handshake and structured tool responses.',
  },
  'Configuration support': {
    dot: 'bg-amber-500',
    shortLabel: 'Configuration support',
    description:
      'Live Marketplace extension or project-scoped setup preview with explicit --apply approval.',
  },
  'Under evaluation': {
    dot: 'bg-zinc-400',
    shortLabel: 'Under evaluation',
    description:
      'Configuration alignment is being tracked; no verified interception claimed.',
  },
};

const HERO_DOCK_LOGOS = [
  'VS Code',
  'Codex',
  'Claude Code',
  'Cursor',
  'GitHub Copilot CLI',
  'Gemini CLI',
  'Antigravity',
  'Kiro',
];

type PlatformInstallTabId = 'vscode' | 'codex' | 'claude-code' | 'cursor' | 'copilot-cli';

interface PlatformInstallGuide {
  id: PlatformInstallTabId;
  label: string;
  logoName: string;
  status: string;
  summary: string;
  filename: string;
  code: string;
  note: string;
  actionLabel?: string;
  actionUrl?: string;
}

const PLATFORM_GUIDES: PlatformInstallGuide[] = [
  {
    id: 'vscode',
    label: 'VS Code',
    logoName: 'VS Code',
    status: 'Live on Marketplace',
    summary:
      'Install the official BrapAI extension directly from the Visual Studio Code Marketplace or via the VS Code CLI.',
    filename: 'terminal',
    code: `code --install-extension BrapAI.brapai`,
    note: 'Extension ID: BrapAI.brapai. Works alongside the local Python runtime (v0.2.2).',
    actionLabel: 'Install in VS Code',
    actionUrl: VSCODE_MARKETPLACE_URL,
  },
  {
    id: 'codex',
    label: 'Codex',
    logoName: 'Codex',
    status: 'Verified direct tool execution',
    summary:
      'Install v0.2.2 from PyPI, verify MCP imports with brapai check --mcp, preview project-scoped configuration, and apply only after review.',
    filename: 'codex-setup.sh',
    code: `python -m pip install "brapai[mcp]==0.2.2"
brapai check --mcp
brapai setup --host codex --project .

# Apply only after reviewing the dry-run preview
brapai setup --host codex --project . --apply`,
    note: 'Verified direct tool execution. BrapAI never writes config files without --apply.',
  },
  {
    id: 'claude-code',
    label: 'Claude Code',
    logoName: 'Claude Code',
    status: 'Source-hosted example · Connection testing',
    summary:
      'A source-hosted Claude Code integration example is available in the BrapAI GitHub repository for connecting the local stdio MCP gateway.',
    filename: 'claude-code-example.sh',
    code: `# 1. Install BrapAI v0.2.2 with MCP gateway extras
python -m pip install "brapai[mcp]==0.2.2"

# 2. Verify Python >=3.10, SQLite WAL, optional MCP deps, and API imports
brapai check --mcp

# 3. Preview project-scoped configuration (no files written)
brapai setup --host claude-code --project .`,
    note: 'Source-hosted example only; independent project with no official vendor partnership implied.',
    actionLabel: 'Source example on GitHub',
    actionUrl: 'https://github.com/BrapAi/brapai',
  },
  {
    id: 'cursor',
    label: 'Cursor',
    logoName: 'Cursor',
    status: 'Source-hosted example · Review pending',
    summary:
      'Use the source-hosted Cursor integration example and local CLI setup preview while the Cursor marketplace listing review is pending.',
    filename: 'cursor-setup.sh',
    code: `python -m pip install "brapai[mcp]==0.2.2"
brapai check --mcp
brapai setup --host cursor --project .

# Apply only after reviewing the generated output
brapai setup --host cursor --project . --apply`,
    note: 'Cursor marketplace review is pending. Local project-scoped setup and source-hosted example are ready now.',
    actionLabel: 'Source example on GitHub',
    actionUrl: 'https://github.com/BrapAi/brapai',
  },
  {
    id: 'copilot-cli',
    label: 'GitHub Copilot CLI',
    logoName: 'GitHub Copilot CLI',
    status: 'CLI connection testing',
    summary:
      'GitHub Copilot CLI connection testing is tracked separately from the live VS Code Marketplace extension.',
    filename: 'copilot-cli.sh',
    code: `# Verify local runtime, optional MCP deps, and API imports
python -m pip install "brapai[mcp]==0.2.2"
brapai check --mcp`,
    note: 'Looking for editor support? The VS Code Marketplace extension (BrapAI.brapai) is live separately.',
    actionLabel: 'Open VS Code extension',
    actionUrl: VSCODE_MARKETPLACE_URL,
  },
];

function HostCard({
  item,
  onSelectGuide,
}: {
  item: ClientIntegration;
  onSelectGuide: (tabId: PlatformInstallTabId) => void;
}) {
  const tier = TIER_META[item.tier];
  const hasSetup = item.tier !== 'Under evaluation';

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-5 transition-all duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)]/45">
      <div>
        <div className="flex items-start justify-between gap-3">
          <IntegrationLogo
            name={item.name}
            size="lg"
            className="transition-transform duration-200 group-hover:scale-[1.04]"
          />
          {item.installUrl ? (
            <a
              href={item.installUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${item.name} Marketplace listing`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] opacity-70 transition-all duration-150 hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] hover:opacity-100"
            >
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
            </a>
          ) : (
            hasSetup && (
              <Link
                to="/docs?page=mcp-clients"
                aria-label={`Open MCP setup guide for ${item.name}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] opacity-70 transition-all duration-150 hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] hover:opacity-100"
              >
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
              </Link>
            )
          )}
        </div>

        <h3 className="mt-4 text-[16px] font-medium tracking-[-0.015em] text-[var(--text-primary)]">
          {item.name}
        </h3>
        <div className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
          {item.interface}
        </div>

        <p className="mt-3 text-[13px] leading-[1.58] text-[var(--text-secondary)]">
          {item.detail}
        </p>
      </div>

      <div className="mt-5 space-y-3 border-t border-[var(--border-hairline)] pt-3.5">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-2 text-[12px] font-medium text-[var(--text-primary)]">
            <span className={`h-2 w-2 shrink-0 rounded-full ${tier.dot}`} aria-hidden="true" />
            <span className="truncate">{tier.shortLabel}</span>
          </span>
          {item.statusNote && (
            <div className="pl-4 text-[11px] text-[var(--text-secondary)]">{item.statusNote}</div>
          )}
        </div>

        {(item.installUrl || item.installTabId || item.secondaryUrl) && (
          <div className="flex flex-wrap items-center gap-2">
            {item.installUrl ? (
              <a
                href={item.installUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1 rounded-full bg-[var(--accent-solid)] px-3 text-[11px] font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85 whitespace-nowrap"
              >
                <span>{item.installLabel ?? 'Install'}</span>
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.7} />
              </a>
            ) : (
              item.installTabId && (
                <button
                  type="button"
                  onClick={() => onSelectGuide(item.installTabId!)}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-3 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer whitespace-nowrap"
                >
                  <span>{item.installLabel ?? 'Install guide'}</span>
                  <ArrowRight className="h-3 w-3" strokeWidth={1.7} />
                </button>
              )
            )}

            {item.secondaryUrl && (
              <a
                href={item.secondaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border-hairline)] px-3 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
              >
                <span>{item.secondaryLabel ?? 'More'}</span>
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function FrameworkRow({ item }: { item: ClientIntegration }) {
  const tier = TIER_META[item.tier];

  return (
    <div className="group flex items-start gap-4 bg-[var(--bg-primary)] p-5 transition-colors duration-150 hover:bg-[var(--bg-secondary)]/55 sm:p-6">
      <IntegrationLogo
        name={item.name}
        size="md"
        className="mt-0.5 transition-transform duration-200 group-hover:scale-[1.05]"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h3 className="text-[15px] font-medium tracking-[-0.01em] text-[var(--text-primary)]">
            {item.name}
          </h3>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
            <span className={`h-1.5 w-1.5 rounded-full ${tier.dot}`} aria-hidden="true" />
            <span>{tier.shortLabel}</span>
          </span>
        </div>
        <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--text-secondary)]">
          {item.detail}
        </p>
        <div className="mt-2 font-mono text-[11px] text-[var(--text-secondary)]/85">
          {item.interface}
        </div>
      </div>
    </div>
  );
}

export function IntegrationsPage() {
  const [filter, setFilter] = useState<'All' | VerificationTier>('All');
  const [query, setQuery] = useState('');
  const [activeGuideId, setActiveGuideId] = useState<PlatformInstallTabId>('vscode');
  const guideRef = useRef<HTMLElement>(null);

  const counts = useMemo(() => {
    const map: Record<string, number> = { All: CLIENT_INTEGRATIONS.length };
    for (const item of CLIENT_INTEGRATIONS) {
      map[item.tier] = (map[item.tier] ?? 0) + 1;
    }
    return map;
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CLIENT_INTEGRATIONS.filter((item) => {
      if (filter !== 'All' && item.tier !== filter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.interface.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q) ||
        item.tier.toLowerCase().includes(q) ||
        (item.statusNote ?? '').toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  const hosts = visible.filter((i) => i.group === 'AI tools & editors');
  const frameworks = visible.filter((i) => i.group === 'Python frameworks');
  const activeGuide =
    PLATFORM_GUIDES.find((g) => g.id === activeGuideId) ?? PLATFORM_GUIDES[0];

  const handleSelectGuide = (tabId: PlatformInstallTabId) => {
    setActiveGuideId(tabId);
    guideRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-14 sm:px-8 sm:py-20">
      {/* Header + Ecosystem Color Dock */}
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            Integrations · v0.2.2 · Developer preview
          </div>
          <h1 className="mt-3 text-[clamp(2rem,4vw,3.1rem)] leading-[1.06] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
            Works alongside your AI tools.
          </h1>
          <p className="mt-4 text-[15px] leading-[1.6] text-[var(--text-secondary)]">
            Each integration lists its current verification level and installation path. BrapAI is
            an independent open-source project and does not imply official partnerships with any
            listed tool or vendor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)]/50 p-3">
          {HERO_DOCK_LOGOS.map((name) => (
            <IntegrationLogo key={name} name={name} size="md" />
          ))}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mt-10 flex flex-col gap-4 border-y border-[var(--border-hairline)] py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((item) => {
            const active = filter === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-[var(--accent-contrast)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="integrations-filter-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 z-0 rounded-full bg-[var(--accent-solid)]"
                  />
                )}
                <span className="relative z-10">{item}</span>
                <span
                  className={`relative z-10 font-mono text-[10px] ${
                    active ? 'opacity-75' : 'opacity-60'
                  }`}
                >
                  {counts[item] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-[240px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter integrations…"
            aria-label="Filter integrations"
            className="h-9 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-primary)] pl-9 pr-8 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 outline-none transition-colors focus:border-[var(--border-strong)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {visible.length === 0 && (
        <div className="mt-12 rounded-2xl border border-dashed border-[var(--border-strong)] p-12 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            No integrations match your current filter.
          </p>
          <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
            Try clearing your search or switching back to all verification levels.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('All');
              setQuery('');
            }}
            className="mt-4 inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Directory Sections */}
      <div className="mt-12 space-y-14">
        {hosts.length > 0 && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                  AI tools &amp; editors
                </h2>
                <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                  Marketplace extension, local MCP stdio gateway integrations, and project-scoped
                  setup guides.
                </p>
              </div>
              <Link
                to="/docs?page=mcp-clients"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70"
              >
                <span>Open MCP setup workbench</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {hosts.map((item) => (
                <HostCard key={item.name} item={item} onSelectGuide={handleSelectGuide} />
              ))}
            </div>
          </section>
        )}

        {/* Platform Installation & Community Setup Panel */}
        <section
          ref={guideRef}
          id="platform-install"
          className="scroll-mt-24 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)]/35 p-5 sm:p-7"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                Platform installation
              </h2>
              <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                Install commands and community setup steps for supported editors and CLIs.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Platform installation guides"
              className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-1 sm:rounded-full"
            >
              {PLATFORM_GUIDES.map((guide) => {
                const active = guide.id === activeGuideId;
                return (
                  <button
                    key={guide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveGuideId(guide.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {guide.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="space-y-4 lg:col-span-5">
              <div className="flex items-center gap-3">
                <IntegrationLogo name={activeGuide.logoName} size="md" />
                <div>
                  <div className="text-[15px] font-medium text-[var(--text-primary)]">
                    {activeGuide.label}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">{activeGuide.status}</div>
                </div>
              </div>
              <p className="text-[13px] leading-[1.6] text-[var(--text-secondary)]">
                {activeGuide.summary}
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {activeGuide.actionUrl && (
                  <a
                    href={activeGuide.actionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent-solid)] px-4 text-xs font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85 whitespace-nowrap"
                  >
                    <span>{activeGuide.actionLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                  </a>
                )}
                <Link
                  to="/docs?page=mcp-clients"
                  className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] whitespace-nowrap"
                >
                  <span>Full MCP guide</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                </Link>
              </div>
              <p className="text-[11px] leading-[1.55] text-[var(--text-secondary)]">
                {activeGuide.note}
              </p>
            </div>

            <div className="lg:col-span-7">
              <CodeBlock
                code={activeGuide.code}
                language="bash"
                filename={activeGuide.filename}
              />
            </div>
          </div>
        </section>

        {frameworks.length > 0 && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="flex items-start gap-3">
                <IntegrationLogo name="Python" size="md" className="mt-0.5" />
                <div>
                  <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                    Python agent frameworks
                  </h2>
                  <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                    Direct Python tool wrapping via <span className="font-mono">@session.guard</span> inside our local test harness.
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs text-[var(--text-secondary)]">
                {frameworks.length} frameworks
              </span>
            </div>

            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--border-hairline)] md:grid-cols-2">
              {frameworks.map((item) => (
                <FrameworkRow key={item.name} item={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Verification Legend */}
      <section className="mt-16 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)]/55 p-6 sm:p-7">
        <h2 className="text-sm font-medium text-[var(--text-primary)]">
          Understanding verification levels
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-6 text-[13px] leading-[1.6] text-[var(--text-secondary)] sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              'Configuration support',
              'Connection testing',
              'Direct tool execution testing',
              'Under evaluation',
            ] as VerificationTier[]
          ).map((tierName) => {
            const meta = TIER_META[tierName];
            return (
              <div key={tierName}>
                <div className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                  <span className={`h-2 w-2 rounded-full ${meta.dot}`} aria-hidden="true" />
                  <span>{meta.shortLabel}</span>
                </div>
                <p className="mt-1.5">{meta.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
