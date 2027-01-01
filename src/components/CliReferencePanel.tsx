import React, { useState } from 'react';
import { ChevronDown, Terminal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CodeBlock } from './CodeBlock';

type CliGroupId = 'all' | 'check' | 'recovery' | 'demo' | 'setup';

interface CliFlag {
  flag: string;
  description: string;
  behavior: string;
}

interface CliCommandSpec {
  id: Exclude<CliGroupId, 'all'>;
  command: string;
  summary: string;
  safety: string;
  snippet: string;
  flags: CliFlag[];
  exampleOutput: string[];
}

const CLI_COMMANDS: CliCommandSpec[] = [
  {
    id: 'check',
    command: 'brapai check',
    summary:
      'Inspect local Python version, SQLite WAL readiness, optional MCP dependencies, and API imports without mutating project files.',
    safety: 'Read-only',
    snippet: `# Standard environment check
brapai check

# Check optional MCP dependency and API imports
brapai check --mcp

# Redact local filesystem paths and export a JSON diagnostic report
brapai check --mcp --redact-paths --report diagnostics.json`,
    flags: [
      {
        flag: '--mcp',
        description: 'Verify optional MCP gateway dependency installation and API imports.',
        behavior: 'Recommended during MCP onboarding.',
      },
      {
        flag: '--redact-paths',
        description: 'Mask local filesystem paths in printed output and generated reports.',
        behavior: 'Recommended when sharing logs or opening issues.',
      },
      {
        flag: '--report diagnostics.json',
        description: 'Write structured diagnostic results to the specified JSON file path.',
        behavior: 'Creates or overwrites only the target report file.',
      },
    ],
    exampleOutput: [
      '$ brapai check --mcp --redact-paths',
      'python_version   >=3.10     ok',
      'sqlite_wal       available  ok',
      'mcp_extras       installed  ok',
      'mcp_api_import   verified   ok',
      'workspace_path   <redacted>',
      'Status: ready (no project files modified).',
    ],
  },
  {
    id: 'recovery',
    command: 'brapai --db agent.db recovery --json',
    summary:
      'Read-only Recovery Inspector view of running and uncertain steps, recorded attempts, event counts, and audit-chain status.',
    safety: 'Read-only',
    snippet: `# Inspect interrupted operations without modifying the ledger
brapai --db agent.db recovery --json`,
    flags: [
      {
        flag: '--db <path>',
        description: 'Path to the local SQLite execution ledger to inspect.',
        behavior: 'Opened read-only.',
      },
      {
        flag: 'recovery',
        description: 'Summarize running steps, uncertain steps, recorded attempts, event counts, and audit-chain status.',
        behavior: 'Does not auto-resolve uncertainty.',
      },
      {
        flag: '--json',
        description: 'Output structured JSON suitable for scripts, audits, and human review.',
        behavior: 'Read-only inspection output.',
      },
    ],
    exampleOutput: [
      '$ brapai --db agent.db recovery --json',
      '{',
      '  "read_only": true,',
      '  "ledger_modified": false,',
      '  "auto_resolved": false,',
      '  "running_steps": 0,',
      '  "uncertain_steps": 1,',
      '  "recorded_attempts": 24,',
      '  "event_count": 48,',
      '  "audit_chain": "verified"',
      '}',
    ],
  },
  {
    id: 'demo',
    command: 'brapai demo',
    summary:
      'Run the improved local deterministic demo reporting uncertain steps both at the moment of interruption and after recovery.',
    safety: 'Local simulation',
    snippet: `# Run deterministic runtime demo without ANSI color codes
brapai demo --no-color`,
    flags: [
      {
        flag: '--no-color',
        description: 'Disable terminal color escape sequences for plain logs and CI output.',
        behavior: 'Safe in non-interactive shells.',
      },
    ],
    exampleOutput: [
      '$ brapai demo --no-color',
      '01. Interrupted state    23 done, 1 uncertain (receipt lost)',
      '02. Recovery inspection  completed steps skipped; uncertain paused for review',
      '03. Policy check         hidden send_email attempt [blocked]',
      '04. After recovery       40 done, 0 uncertain (simulated demo)',
      '05. Audit chain          verified (0 real emails sent)',
    ],
  },
  {
    id: 'setup',
    command: 'brapai setup',
    summary:
      'Preview project-scoped host setup changes by default. Pass --apply only after reviewing the proposed diff.',
    safety: 'Preview by default',
    snippet: `# Dry-run preview (does not modify files)
brapai setup --host codex --project .

# Explicitly authorize writing project-scoped configuration
brapai setup --host codex --project . --apply`,
    flags: [
      {
        flag: '--host <name>',
        description: 'Target local client configuration format (e.g., codex, cursor).',
        behavior: 'Required.',
      },
      {
        flag: '--project <path>',
        description: 'Project root directory for scoping configuration output.',
        behavior: 'Required.',
      },
      {
        flag: '--apply',
        description: 'Write the previewed configuration change to disk.',
        behavior: 'Explicit consent required.',
      },
    ],
    exampleOutput: [
      '$ brapai setup --host codex --project .',
      '[preview] host=codex project=.',
      '[preview] target=./.codex/mcp.json (+1 server: brapai)',
      '[preview] No files modified. Re-run with --apply to authorize.',
    ],
  },
];

const FILTER_TABS: Array<{ id: CliGroupId; label: string }> = [
  { id: 'all', label: 'All commands' },
  { id: 'check', label: 'check' },
  { id: 'recovery', label: 'recovery' },
  { id: 'demo', label: 'demo' },
  { id: 'setup', label: 'setup' },
];

export function CliReferencePanel() {
  const [filter, setFilter] = useState<CliGroupId>('all');
  const [expandedOutput, setExpandedOutput] = useState<Record<string, boolean>>({
    check: true,
    recovery: true,
  });

  const visible =
    filter === 'all' ? CLI_COMMANDS : CLI_COMMANDS.filter((c) => c.id === filter);

  const toggleOutput = (id: string) => {
    setExpandedOutput((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-8">
      {/* Quick jump / filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-5">
        <div
          role="tablist"
          aria-label="Filter CLI commands"
          className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-1"
        >
          {FILTER_TABS.map((tab) => {
            const active = tab.id === filter;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  tab.id === 'all' ? '' : 'font-mono'
                } ${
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

        <div className="text-xs text-[var(--text-secondary)]">
          Showing {visible.length} of {CLI_COMMANDS.length} commands
        </div>
      </div>

      {/* Command Reference Blocks */}
      <div className="space-y-10">
        {visible.map((item) => {
          const isOutputOpen = Boolean(expandedOutput[item.id]);
          return (
            <section
              key={item.id}
              id={`cli-${item.id}`}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-5 sm:p-6 space-y-5"
            >
              {/* Header row */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-mono text-lg font-medium tracking-[-0.015em] text-[var(--text-primary)]">
                    {item.command}
                  </h2>
                  <p className="mt-1.5 max-w-[62ch] text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                    {item.summary}
                  </p>
                </div>
                <span className="text-xs font-medium text-[var(--text-secondary)] whitespace-nowrap shrink-0 sm:pt-1">
                  {item.safety}
                </span>
              </div>

              {/* Syntax-highlighted copyable usage */}
              <CodeBlock
                code={item.snippet}
                language="bash"
                filename={`${item.id}.sh`}
                className="bg-[var(--bg-primary)]"
              />

              {/* Options / Flags Table */}
              <div>
                <div className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
                  Options &amp; flags
                </div>
                <div className="divide-y divide-[var(--border-hairline)] overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-primary)]">
                  {item.flags.map((f) => (
                    <div
                      key={f.flag}
                      className="grid grid-cols-1 gap-1.5 px-4 py-3 text-[13px] md:grid-cols-12 md:items-baseline md:gap-4"
                    >
                      <code className="font-mono text-xs font-medium text-[var(--text-primary)] md:col-span-4 break-words">
                        {f.flag}
                      </code>
                      <span className="text-[var(--text-secondary)] leading-[1.5] md:col-span-5">
                        {f.description}
                      </span>
                      <span className="text-xs text-[var(--text-muted)] md:col-span-3 md:text-right">
                        {f.behavior}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Collapsible Example Output */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleOutput(item.id)}
                  aria-expanded={isOutputOpen}
                  className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <Terminal className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>{isOutputOpen ? 'Hide example output' : 'View example output'}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      isOutputOpen ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.5}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOutputOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-2.5 overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 font-mono text-xs leading-[1.7] text-[var(--text-secondary)]"
                    >
                      {item.exampleOutput.map((line, i) => (
                        <div
                          key={i}
                          className={
                            i === 0 ? 'text-[var(--text-primary)] font-medium' : undefined
                          }
                        >
                          {line}
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
