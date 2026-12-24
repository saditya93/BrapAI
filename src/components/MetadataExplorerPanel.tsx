import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FileJson2,
  FileText,
  Globe,
  Terminal,
} from 'lucide-react';
import { CodeBlock } from './CodeBlock';

type MetadataCategory = 'Agent docs' | 'Structured JSON' | 'Crawler discovery';
type ViewMode = 'formatted' | 'raw';

interface MetadataFileSpec {
  id: string;
  path: string;
  label: string;
  category: MetadataCategory;
  format: 'MD' | 'JSON' | 'XML' | 'TXT';
  contentType: string;
  language: 'markdown' | 'json' | 'xml' | 'text';
  description: string;
  hasFormattedView: boolean;
}

const METADATA_FILES: MetadataFileSpec[] = [
  {
    id: 'llms',
    path: '/llms.txt',
    label: 'llms.txt',
    category: 'Agent docs',
    format: 'MD',
    contentType: 'text/plain; charset=utf-8',
    language: 'markdown',
    description: 'Concise overview, boundaries, and key links for AI readers.',
    hasFormattedView: false,
  },
  {
    id: 'llms-full',
    path: '/llms-full.txt',
    label: 'llms-full.txt',
    category: 'Agent docs',
    format: 'MD',
    contentType: 'text/plain; charset=utf-8',
    language: 'markdown',
    description: 'Consolidated plain-text reference covering install, SDK, and security.',
    hasFormattedView: false,
  },
  {
    id: 'install',
    path: '/install.json',
    label: 'install.json',
    category: 'Structured JSON',
    format: 'JSON',
    contentType: 'application/json',
    language: 'json',
    description: 'Source checkout install steps, dependency groups, and consent notes.',
    hasFormattedView: true,
  },
  {
    id: 'mcp',
    path: '/mcp.json',
    label: 'mcp.json',
    category: 'Structured JSON',
    format: 'JSON',
    contentType: 'application/json',
    language: 'json',
    description: 'Local stdio MCP gateway permissions, config example, and limitations.',
    hasFormattedView: true,
  },
  {
    id: 'software',
    path: '/software.json',
    label: 'software.json',
    category: 'Structured JSON',
    format: 'JSON',
    contentType: 'application/ld+json',
    language: 'json',
    description: 'Schema.org software application identifier, version, and license.',
    hasFormattedView: true,
  },
  {
    id: 'sitemap',
    path: '/sitemap.xml',
    label: 'sitemap.xml',
    category: 'Crawler discovery',
    format: 'XML',
    contentType: 'application/xml',
    language: 'xml',
    description: 'Public routes and crawl priorities for search engines.',
    hasFormattedView: true,
  },
  {
    id: 'robots',
    path: '/robots.txt',
    label: 'robots.txt',
    category: 'Crawler discovery',
    format: 'TXT',
    contentType: 'text/plain; charset=utf-8',
    language: 'text',
    description: 'Public crawler access rules and sitemap reference.',
    hasFormattedView: true,
  },
];

const CATEGORIES: MetadataCategory[] = [
  'Agent docs',
  'Structured JSON',
  'Crawler discovery',
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function CategoryIcon({ format }: { format: MetadataFileSpec['format'] }) {
  if (format === 'JSON') return <FileJson2 className="h-4 w-4 shrink-0" strokeWidth={1.6} />;
  if (format === 'XML') return <FileCode2 className="h-4 w-4 shrink-0" strokeWidth={1.6} />;
  return <FileText className="h-4 w-4 shrink-0" strokeWidth={1.6} />;
}

function KeyValueGrid({ items }: { items: Array<{ label: string; value: string; mono?: boolean }> }) {
  return (
    <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--border-hairline)] sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="bg-[var(--bg-primary)] px-4 py-3">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">
            {item.label}
          </div>
          <div
            className={`mt-1 break-words text-[13px] font-medium text-[var(--text-primary)] ${
              item.mono ? 'font-mono text-xs' : ''
            }`}
          >
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
}

function FormattedPreview({ file, raw }: { file: MetadataFileSpec; raw: string }) {
  if (file.id === 'sitemap') {
    const matches = [...raw.matchAll(/<loc>(.*?)<\/loc>\s*<priority>(.*?)<\/priority>/g)];
    const urls = matches.map((m) => ({ loc: m[1], priority: m[2] }));

    return (
      <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] divide-y divide-[var(--border-hairline)]">
        <div className="grid grid-cols-12 px-4 py-2.5 text-[11px] font-medium text-[var(--text-secondary)]">
          <span className="col-span-7">Public route</span>
          <span className="col-span-5 text-right">Priority</span>
        </div>
        {urls.map((u) => {
          const pct = Math.max(0, Math.min(100, Math.round(parseFloat(u.priority) * 100)));
          let routePath = u.loc;
          try {
            if (/^https?:\/\//i.test(u.loc)) {
              routePath = new URL(u.loc).pathname || '/';
            }
          } catch {
            routePath = u.loc;
          }
          return (
            <div
              key={u.loc}
              className="grid grid-cols-12 items-center gap-3 px-4 py-3 text-[13px]"
            >
              <Link
                to={routePath}
                className="col-span-7 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70"
              >
                <span>{routePath}</span>
                <ExternalLink className="h-3 w-3 text-[var(--text-secondary)]" />
              </Link>
              <div className="col-span-5 flex items-center justify-end gap-2.5">
                <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-[var(--bg-secondary)] sm:block">
                  <div
                    className="h-full rounded-full bg-[var(--text-primary)]/75"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="font-mono text-xs text-[var(--text-secondary)]">{u.priority}</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (file.id === 'robots') {
    const lines = raw
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    return (
      <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] divide-y divide-[var(--border-hairline)]">
        {lines.map((line, idx) => {
          const colonIdx = line.indexOf(':');
          const key = colonIdx > -1 ? line.slice(0, colonIdx) : 'Rule';
          const value = colonIdx > -1 ? line.slice(colonIdx + 1).trim() : line;
          return (
            <div key={`${key}-${idx}`} className="flex items-center justify-between gap-4 px-4 py-3 text-[13px]">
              <span className="text-xs font-medium text-[var(--text-secondary)]">{key}</span>
              <span className="font-mono text-xs font-medium text-[var(--text-primary)]">{value}</span>
            </div>
          );
        })}
      </div>
    );
  }

  try {
    const data = JSON.parse(raw) as Record<string, any>;

    if (file.id === 'install') {
      const cloneUnix: string[] =
        data.installation?.virtual_env?.unix ?? data.installation?.clone_and_venv?.unix ?? [];
      const cloneWin: string[] =
        data.installation?.virtual_env?.windows_powershell ??
        data.installation?.clone_and_venv?.windows_powershell ??
        [];
      const mcpCommands: string[] =
        data.installation?.pypi_mcp?.commands ??
        data.installation?.mcp_source_checkout?.commands ??
        [];
      const pyCommands: string[] =
        data.installation?.pypi_core?.commands ??
        data.installation?.python_source_checkout?.commands ??
        [];
      const applyCmd: string = data.installation?.apply_host_setup?.command ?? '';

      return (
        <div className="space-y-5">
          <KeyValueGrid
            items={[
              { label: 'Package', value: String(data.package ?? ''), mono: true },
              { label: 'Version', value: String(data.version ?? ''), mono: true },
              { label: 'License', value: String(data.license ?? '') },
              { label: 'Python required', value: String(data.python_requires ?? ''), mono: true },
              {
                label: 'Dependency groups',
                value: Array.isArray(data.dependency_groups)
                  ? data.dependency_groups.join(', ')
                  : '',
                mono: true,
              },
              {
                label: 'Release status',
                value: String(data.release_status ?? '').replace(/_/g, ' '),
              },
            ]}
          />

          {cloneUnix.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                Virtual environment (macOS / Linux)
              </div>
              <CodeBlock code={cloneUnix.join('\n')} language="bash" filename="venv-unix.sh" />
            </div>
          )}

          {cloneWin.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                Virtual environment (Windows PowerShell)
              </div>
              <CodeBlock code={cloneWin.join('\n')} language="bash" filename="venv-win.ps1" />
            </div>
          )}

          <div className="space-y-2.5">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              PyPI install with MCP extra
            </div>
            <CodeBlock code={mcpCommands.join('\n')} language="bash" filename="mcp-install.sh" />
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Core Python package (PyPI)
            </div>
            <CodeBlock code={pyCommands.join('\n')} language="bash" filename="python-install.sh" />
          </div>

          {applyCmd && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-3.5 text-[13px]">
              <div className="text-xs font-medium text-[var(--text-primary)]">
                Explicit consent required for host setup
              </div>
              <p className="mt-1 text-xs leading-[1.55] text-[var(--text-secondary)]">
                {data.installation?.apply_host_setup?.description}
              </p>
              <code className="mt-2 block rounded-lg bg-[var(--bg-secondary)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]">
                {applyCmd}
              </code>
            </div>
          )}
        </div>
      );
    }

    if (file.id === 'mcp') {
      const permissions = (data.permissions ?? {}) as Record<string, string>;
      const limitations: string[] = Array.isArray(data.limitations) ? data.limitations : [];

      return (
        <div className="space-y-5">
          <KeyValueGrid
            items={[
              { label: 'Gateway name', value: String(data.name ?? ''), mono: true },
              { label: 'Transport', value: String(data.transport ?? ''), mono: true },
              { label: 'Version', value: String(data.version ?? ''), mono: true },
              { label: 'Install extra', value: String(data.install_extra ?? ''), mono: true },
              { label: 'License', value: String(data.license ?? '') },
              { label: 'Python required', value: String(data.requires_python ?? ''), mono: true },
            ]}
          />

          <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] divide-y divide-[var(--border-hairline)]">
            <div className="px-4 py-2.5 text-[11px] font-medium text-[var(--text-secondary)]">
              Declared permission scope
            </div>
            {Object.entries(permissions).map(([k, v]) => (
              <div key={k} className="grid grid-cols-1 gap-1 px-4 py-3 text-[13px] sm:grid-cols-12 sm:gap-4">
                <span className="font-mono text-xs font-medium text-[var(--text-primary)] sm:col-span-4">
                  {k}
                </span>
                <span className="text-xs leading-[1.55] text-[var(--text-secondary)] sm:col-span-8">
                  {v}
                </span>
              </div>
            ))}
          </div>

          {data.config_examples?.codex_project_preview && (
            <div className="space-y-2.5">
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                Example project-scoped configuration
              </div>
              <CodeBlock
                code={JSON.stringify(data.config_examples.codex_project_preview, null, 2)}
                language="json"
                filename="mcp.json"
              />
            </div>
          )}

          {limitations.length > 0 && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4">
              <div className="text-xs font-medium text-[var(--text-primary)]">
                Documented limitations
              </div>
              <ul className="mt-2 space-y-1.5 text-xs leading-[1.6] text-[var(--text-secondary)]">
                {limitations.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--text-secondary)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    }

    if (file.id === 'software') {
      return (
        <div className="space-y-5">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-base font-medium text-[var(--text-primary)]">
                  {String(data.name ?? '')}
                </div>
                <div className="mt-0.5 font-mono text-xs text-[var(--text-secondary)]">
                  {String(data['@type'] ?? '')} · v{String(data.softwareVersion ?? '')}
                </div>
              </div>
              <a
                href={String(data.codeRepository ?? 'https://github.com/BrapAi/brapai')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
              >
                <span>Repository</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="mt-3 text-[13px] leading-[1.6] text-[var(--text-secondary)]">
              {String(data.description ?? '')}
            </p>
          </div>

          <KeyValueGrid
            items={[
              { label: 'Category', value: String(data.applicationCategory ?? '') },
              { label: 'Operating systems', value: String(data.operatingSystem ?? '') },
              { label: 'Language', value: String(data.programmingLanguage ?? '') },
              { label: 'Requirements', value: String(data.softwareRequirements ?? ''), mono: true },
              { label: 'License', value: 'Apache-2.0' },
              { label: 'Access', value: data.isAccessibleForFree ? 'Open source & free' : 'Restricted' },
            ]}
          />
        </div>
      );
    }
  } catch {
    // Fall back to raw code block below if JSON parsing ever fails
  }

  return <CodeBlock code={raw} language={file.language} filename={file.label} />;
}

export function MetadataExplorerPanel() {
  const [selectedId, setSelectedId] = useState<string>('llms');
  const [viewMode, setViewMode] = useState<ViewMode>('raw');
  const [cache, setCache] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedAction, setCopiedAction] = useState<'url' | 'curl' | null>(null);

  const activeFile =
    METADATA_FILES.find((f) => f.id === selectedId) ?? METADATA_FILES[0];
  const rawContent = cache[activeFile.path];

  useEffect(() => {
    setViewMode(activeFile.hasFormattedView ? 'formatted' : 'raw');
  }, [activeFile.id, activeFile.hasFormattedView]);

  useEffect(() => {
    if (cache[activeFile.path] !== undefined) {
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(activeFile.path)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => {
        if (!cancelled) {
          setCache((prev) => ({ ...prev, [activeFile.path]: text }));
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(`Could not load ${activeFile.path} inline.`);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeFile.path, cache]);

  const copyText = async (text: string, type: 'url' | 'curl') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedAction(type);
    setTimeout(() => setCopiedAction(null), 1600);
  };

  const fullUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${activeFile.path}`
      : activeFile.path;

  const byteSize = useMemo(() => {
    if (rawContent === undefined) return null;
    return formatBytes(new TextEncoder().encode(rawContent).length);
  }, [rawContent]);

  return (
    <div className="space-y-6">
      {/* Public scope summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-4 py-3">
          <div className="font-mono text-sm font-medium text-[var(--text-primary)]">
            {METADATA_FILES.length} endpoints
          </div>
          <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Public static files served as-is
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-4 py-3">
          <div className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)]">
            <Globe className="h-3.5 w-3.5 text-[var(--text-secondary)]" strokeWidth={1.6} />
            <span>Read-only public data</span>
          </div>
          <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
            No private app config or secrets
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-4 py-3">
          <div className="text-sm font-medium text-[var(--text-primary)]">Live source preview</div>
          <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Fetched directly from served files
          </div>
        </div>
      </div>

      {/* Main 2-column explorer */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* File directory rail */}
        <div className="space-y-5 lg:col-span-4">
          {CATEGORIES.map((category) => {
            const files = METADATA_FILES.filter((f) => f.category === category);
            return (
              <div key={category} className="space-y-1.5">
                <div className="px-2 text-[11px] font-medium text-[var(--text-secondary)]">
                  {category}
                </div>
                <div className="space-y-1">
                  {files.map((file) => {
                    const active = file.id === activeFile.id;
                    return (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => setSelectedId(file.id)}
                        className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors duration-150 cursor-pointer ${
                          active
                            ? 'border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                            : 'border-transparent bg-transparent text-[var(--text-secondary)] hover:border-[var(--border-hairline)] hover:bg-[var(--bg-secondary)]/55 hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span className="mt-0.5">
                          <CategoryIcon format={file.format} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className="truncate font-mono text-xs font-medium text-[var(--text-primary)]">
                              {file.path}
                            </span>
                            <span className="font-mono text-[10px] text-[var(--text-secondary)] shrink-0">
                              {file.format}
                            </span>
                          </span>
                          <span className="mt-0.5 line-clamp-2 block text-[11px] leading-[1.45] text-[var(--text-secondary)]">
                            {file.description}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Inspector Panel */}
        <div className="flex flex-col rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] lg:col-span-8">
          {/* Inspector Header */}
          <div className="flex flex-col gap-3 border-b border-[var(--border-hairline)] p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <code className="font-mono text-sm font-medium text-[var(--text-primary)]">
                  {activeFile.path}
                </code>
                {byteSize && (
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    · {byteSize}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs leading-[1.55] text-[var(--text-secondary)]">
                {activeFile.description}
              </p>
              <div className="mt-1 font-mono text-[10px] text-[var(--text-secondary)]/80">
                {activeFile.contentType}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => copyText(fullUrl, 'url')}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
              >
                {copiedAction === 'url' ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>URL</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => copyText(`curl -s ${fullUrl}`, 'curl')}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
              >
                {copiedAction === 'curl' ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Terminal className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>curl</span>
                  </>
                )}
              </button>
              <a
                href={activeFile.path}
                download={activeFile.label}
                aria-label={`Download ${activeFile.label}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.6} />
              </a>
              <a
                href={activeFile.path}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open raw ${activeFile.label}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
              </a>
            </div>
          </div>

          {/* Optional Formatted / Raw Switcher */}
          {activeFile.hasFormattedView && (
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-2.5 sm:px-5">
              <div className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('formatted')}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === 'formatted'
                      ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Formatted
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('raw')}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === 'raw'
                      ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Raw source
                </button>
              </div>
              <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                Unmodified static file
              </span>
            </div>
          )}

          {/* Inspector Body */}
          <div className="p-4 sm:p-5">
            {loading && rawContent === undefined ? (
              <div className="flex h-48 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] text-xs text-[var(--text-secondary)]">
                Loading {activeFile.path}…
              </div>
            ) : error ? (
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-6 text-center">
                <p className="text-xs text-[var(--text-secondary)]">{error}</p>
                <a
                  href={activeFile.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)] underline underline-offset-4"
                >
                  <span>Open raw file</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ) : rawContent !== undefined ? (
              viewMode === 'formatted' && activeFile.hasFormattedView ? (
                <FormattedPreview file={activeFile} raw={rawContent} />
              ) : (
                <CodeBlock
                  code={rawContent.trimEnd()}
                  language={activeFile.language}
                  filename={activeFile.label}
                  className="bg-[var(--bg-primary)]"
                />
              )
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
