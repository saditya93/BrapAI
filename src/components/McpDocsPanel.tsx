import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { codeToHtml } from 'shiki';
import { useTheme } from '../context/ThemeContext';
import { CodeBlock } from './CodeBlock';
import { IntegrationLogo } from './IntegrationLogo';

type McpClientId =
  | 'codex'
  | 'claude-code'
  | 'cursor'
  | 'gemini-cli'
  | 'antigravity'
  | 'python';

interface McpClientSpec {
  id: McpClientId;
  label: string;
  logoName: string;
  tier: string;
  transport: string;
  filename: string;
  language: 'bash' | 'json' | 'python';
  summary: string;
  getPreviewCode: (ctx: { project: string; ledger: string; pyCmd: string; bin: string }) => string;
  getApplyCode: (ctx: { project: string; ledger: string; pyCmd: string; bin: string }) => string;
  outputPreview: (ctx: { project: string; ledger: string }) => string[];
  outputApply: (ctx: { project: string; ledger: string }) => string[];
}

const MCP_CLIENTS: McpClientSpec[] = [
  {
    id: 'codex',
    label: 'Codex',
    logoName: 'Codex',
    tier: 'Configuration support',
    transport: 'MCP stdio · CLI setup',
    filename: 'terminal',
    language: 'bash',
    summary: 'Project-scoped setup preview and explicit registration via brapai setup.',
    getPreviewCode: ({ project, pyCmd }) => `${pyCmd} -m pip install -e ".[mcp]"
brapai setup --host codex --project ${project}`,
    getApplyCode: ({ project }) => `# Run only after reviewing the dry-run preview
brapai setup --host codex --project ${project} --apply

# Verify environment & local SQLite ledger
brapai check`,
    outputPreview: ({ project }) => [
      `[preview] host=codex project=${project}`,
      '[preview] target=./.codex/mcp.json (add server: brapai)',
      '[preview] no files were modified. Pass --apply to confirm.',
    ],
    outputApply: ({ project, ledger }) => [
      `[applied] host=codex project=${project}`,
      `[config]  ledger=${ledger} transport=stdio`,
      '[check]   python>=3.10 ok · sqlite_wal ok · mcp ok',
    ],
  },
  {
    id: 'claude-code',
    label: 'Claude Code',
    logoName: 'Claude Code',
    tier: 'Connection testing',
    transport: 'MCP stdio',
    filename: 'claude-mcp.sh',
    language: 'bash',
    summary: 'Connect the local BrapAI stdio gateway inside your project scope.',
    getPreviewCode: ({ pyCmd }) => `${pyCmd} -m pip install -e ".[mcp]"
# Check Python, SQLite WAL, and optional MCP extras
brapai check`,
    getApplyCode: ({ ledger }) => `# Register local stdio MCP server in Claude Code
claude mcp add brapai -- brapai mcp serve --ledger ${ledger}`,
    outputPreview: () => [
      '[check] python>=3.10 ok · sqlite_wal ok · mcp ok',
      '[note]  review scope before registering with your client.',
    ],
    outputApply: ({ ledger }) => [
      '[added]  brapai (transport: stdio)',
      `[ledger] ${ledger}`,
      '[note]   only tools routed through this gateway are checked.',
    ],
  },
  {
    id: 'cursor',
    label: 'Cursor',
    logoName: 'Cursor',
    tier: 'Configuration support',
    transport: 'MCP project config',
    filename: '.cursor/mcp.json',
    language: 'json',
    summary: 'Project-scoped MCP server definition for local Cursor configuration.',
    getPreviewCode: ({ ledger, bin }) => `{
  "mcpServers": {
    "brapai": {
      "command": "${bin}",
      "args": ["mcp", "serve", "--ledger", "${ledger}"]
    }
  }
}`,
    getApplyCode: ({ project }) => `# Preview project-scoped configuration diff first
brapai setup --host cursor --project ${project}

# Explicitly authorize writing ./.cursor/mcp.json
brapai setup --host cursor --project ${project} --apply`,
    outputPreview: ({ ledger }) => [
      '[config] transport=stdio (local only, no hosted server URL)',
      `[config] ledger=${ledger}`,
    ],
    outputApply: ({ project }) => [
      `[applied] wrote ${project}/.cursor/mcp.json`,
      '[note]    reload your MCP client to discover tools.',
    ],
  },
  {
    id: 'gemini-cli',
    label: 'Gemini CLI',
    logoName: 'Gemini CLI',
    tier: 'Connection testing',
    transport: 'MCP stdio',
    filename: 'settings.json',
    language: 'json',
    summary: 'Tested local stdio MCP connectivity and structured blocked-action output.',
    getPreviewCode: ({ ledger, bin }) => `{
  "mcpServers": {
    "brapai": {
      "command": "${bin}",
      "args": ["mcp", "serve", "--ledger", "${ledger}"]
    }
  }
}`,
    getApplyCode: () => `# Verify local environment and run deterministic demo
brapai check
brapai demo --no-color`,
    outputPreview: ({ ledger }) => [
      '[transport] stdio local process',
      `[ledger]    ${ledger}`,
    ],
    outputApply: () => [
      '[demo] request received -> permission checked -> action blocked',
      '[demo] 0 external side effects executed.',
    ],
  },
  {
    id: 'antigravity',
    label: 'Antigravity',
    logoName: 'Antigravity',
    tier: 'Connection testing',
    transport: 'MCP stdio',
    filename: 'mcp.json',
    language: 'json',
    summary: 'Tested local MCP discovery and permission boundary responses.',
    getPreviewCode: ({ ledger, bin }) => `{
  "mcpServers": {
    "brapai": {
      "command": "${bin}",
      "args": ["mcp", "serve", "--ledger", "${ledger}"]
    }
  }
}`,
    getApplyCode: () => `# Confirm local MCP dependencies and SQLite readiness
brapai check`,
    outputPreview: ({ ledger }) => [
      '[transport] stdio local process',
      `[ledger]    ${ledger}`,
    ],
    outputApply: () => ['[check] python>=3.10 ok · sqlite_wal ok · mcp ok'],
  },
  {
    id: 'python',
    label: 'Python SDK',
    logoName: 'Python',
    tier: 'Tested tool execution',
    transport: 'In-process guard',
    filename: 'guard_tool.py',
    language: 'python',
    summary: 'Wrap Python tool functions directly inside your agent loop with @session.guard.',
    getPreviewCode: ({ ledger }) => `from brapai.sdk import ActionBlocked, Session

with Session("local-agent", "${ledger}") as session:
    @session.guard("inspect_project")
    def inspect_project(path: str) -> dict:
        return {"path": path, "python": ">=3.10"}

    print(inspect_project("."))`,
    getApplyCode: ({ ledger }) => `from brapai.sdk import ActionBlocked, Session

with Session("local-agent", "${ledger}") as session:
    raw = session.untrusted("External document body", source="invoice.txt")

    @session.guard("send_invoice")
    def send_invoice(recipient: str, body: str) -> str:
        return f"sent:{recipient}"

    try:
        send_invoice("outside@example.net", raw)
    except ActionBlocked as err:
        print(f"Blocked: {err}")`,
    outputPreview: () => [
      "{'path': '.', 'python': '>=3.10'}",
      '[history] recorded locally with SHA-256 entry link',
    ],
    outputApply: () => [
      'Blocked: destination outside permitted policy / untrusted input',
      '[history] blocked decision recorded; tool body did not run.',
    ],
  },
];

interface PipelineStage {
  id: 'client' | 'gateway' | 'tool';
  index: string;
  label: string;
  short: string;
  enters: string;
  runs: string;
  records: string;
  boundary: string;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 'client',
    index: '01',
    label: 'AI Client',
    short: 'Host or agent loop',
    enters: 'A proposed tool call with arguments from your editor or Python agent.',
    runs: 'BrapAI runs alongside the host over local stdio without replacing your model.',
    records: 'Caller metadata and raw argument digest before evaluation.',
    boundary: 'Only calls routed to the registered MCP server pass through BrapAI.',
  },
  {
    id: 'gateway',
    index: '02',
    label: 'Local Gateway',
    short: 'Policy, redaction, SQLite',
    enters: 'Structured MCP tool name, input arguments, and provenance flags.',
    runs: 'Evaluates declared rules, flags untrusted sources, and redacts secret patterns.',
    records: 'Decision entry appended to your local SQLite WAL file with SHA-256 link.',
    boundary: 'No network telemetry or remote control plane. Everything stays on disk.',
  },
  {
    id: 'tool',
    index: '03',
    label: 'Guarded Tool',
    short: 'Execute, pause, or block',
    enters: 'Only requests cleared by local policy (or approved after human review).',
    runs: 'Blocked calls halt before invoking the tool body. Uncertain retries pause.',
    records: 'Final outcome or ActionBlocked reason tied to the prior ledger entry.',
    boundary: 'Unwrapped shell or native OS commands operate outside this boundary.',
  },
];

interface TraceScenario {
  name: string;
  scope: string;
  outcome: 'Allowed' | 'Requires review' | 'Blocked';
  outcomeNote: string;
  requestJson: string;
  responseJson: string;
}

const TRACE_SCENARIOS: TraceScenario[] = [
  {
    name: 'inspect_project_manifest',
    scope: 'Read-only metadata',
    outcome: 'Allowed',
    outcomeNote: 'Permitted without confirmation',
    requestJson: `{
  "tool": "inspect_project_manifest",
  "arguments": {
    "path": "./pyproject.toml"
  }
}`,
    responseJson: `{
  "decision": "allowed",
  "package": "brapai",
  "python_requires": ">=3.10",
  "dependency_groups": ["dev", "mcp", "models"],
  "recorded": true
}`,
  },
  {
    name: 'prepare_invoice_draft',
    scope: 'External document input',
    outcome: 'Requires review',
    outcomeNote: 'Paused until approved locally',
    requestJson: `{
  "tool": "prepare_invoice_draft",
  "arguments": {
    "amount": 35.00,
    "source": "invoice_sample.txt"
  }
}`,
    responseJson: `{
  "decision": "needs_review",
  "read_permission": "allowed",
  "draft_action": "paused_for_approval",
  "provenance": "untrusted_document"
}`,
  },
  {
    name: 'send_invoice',
    scope: 'Destination policy',
    outcome: 'Blocked',
    outcomeNote: 'Halted before external call',
    requestJson: `{
  "tool": "send_invoice",
  "arguments": {
    "recipient": "outside@example.net",
    "amount": 35.00
  }
}`,
    responseJson: `{
  "decision": "ActionBlocked",
  "reason": "destination_outside_policy",
  "external_call_executed": false,
  "recorded": true
}`,
  },
];

function InlineCopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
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
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={`Copy ${label}`}
      className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

function HighlightedJsonPane({ code }: { code: string }) {
  const { theme } = useTheme();
  const [html, setHtml] = useState('');

  useEffect(() => {
    let active = true;
    const shikiTheme = theme === 'dark' ? 'github-dark' : 'github-light';
    codeToHtml(code, {
      lang: 'json',
      theme: shikiTheme,
      colorReplacements:
        theme === 'dark' ? { '#24292e': 'transparent' } : { '#fff': 'transparent', '#ffffff': 'transparent' },
    })
      .then((out) => {
        if (active) setHtml(out);
      })
      .catch(() => {
        if (active) setHtml('');
      });
    return () => {
      active = false;
    };
  }, [code, theme]);

  if (!html) {
    return (
      <pre className="m-0 overflow-x-auto bg-[var(--bg-primary)] p-4 font-mono text-xs leading-[1.7] text-[var(--text-primary)] sm:p-5">
        <code>{code}</code>
      </pre>
    );
  }

  return (
    <div
      className="shiki-frame flex-1 overflow-x-auto bg-[var(--bg-primary)] p-4 sm:p-5"
      // Shiki generates sanitized syntax-highlighted HTML from static local code strings
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function McpDocsPanel() {
  const [activeStageId, setActiveStageId] = useState<PipelineStage['id']>('gateway');
  const [clientId, setClientId] = useState<McpClientId>('codex');
  const [mode, setMode] = useState<'preview' | 'apply'>('preview');
  const [os, setOs] = useState<'unix' | 'windows'>('unix');
  const [projectPath, setProjectPath] = useState('.');
  const [ledgerPath, setLedgerPath] = useState('./brapai.sqlite');
  const [scenarioName, setScenarioName] = useState(TRACE_SCENARIOS[0].name);

  const stage = PIPELINE_STAGES.find((s) => s.id === activeStageId) ?? PIPELINE_STAGES[1];
  const client = MCP_CLIENTS.find((c) => c.id === clientId) ?? MCP_CLIENTS[0];
  const scenario = TRACE_SCENARIOS.find((t) => t.name === scenarioName) ?? TRACE_SCENARIOS[0];

  const ctx = useMemo(
    () => ({
      project: projectPath.trim() || '.',
      ledger: ledgerPath.trim() || './brapai.sqlite',
      pyCmd: os === 'windows' ? 'py' : 'python',
      bin: os === 'windows' ? 'brapai.exe' : 'brapai',
    }),
    [projectPath, ledgerPath, os]
  );

  const activeCode = mode === 'preview' ? client.getPreviewCode(ctx) : client.getApplyCode(ctx);
  const activeOutput = mode === 'preview' ? client.outputPreview(ctx) : client.outputApply(ctx);

  return (
    <div className="space-y-16">
      {/* 1. Open Single-Axis Gateway Signal Path (no card stack) */}
      <section className="border-t border-[var(--border-hairline)] pt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--text-primary)]">
            Request boundary
          </h2>
          <span className="text-xs text-[var(--text-secondary)]">
            Select a stage to read its contract
          </span>
        </div>

        {/* Hairline underline stepper */}
        <div
          role="tablist"
          aria-label="Local MCP gateway stages"
          className="mt-7 grid grid-cols-1 border-b border-[var(--border-hairline)] sm:grid-cols-3"
        >
          {PIPELINE_STAGES.map((item, idx) => {
            const active = item.id === activeStageId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveStageId(item.id)}
                className="group relative flex items-center justify-between gap-3 py-4 pr-4 text-left transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                      {item.index}.
                    </span>
                    <span
                      className={`text-[15px] font-medium transition-colors ${
                        active
                          ? 'text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <div className="mt-0.5 pl-6 text-xs text-[var(--text-secondary)]">
                    {item.short}
                  </div>
                </div>
                {idx < PIPELINE_STAGES.length - 1 && (
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden h-3.5 w-3.5 shrink-0 text-[var(--border-strong)] sm:block"
                    strokeWidth={1.5}
                  />
                )}
                {active && (
                  <motion.span
                    layoutId="mcp-stage-underline"
                    transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                    className="absolute inset-x-0 -bottom-px h-[1.5px] bg-[var(--text-primary)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Open ledger spec rows */}
        <AnimatePresence mode="wait">
          <motion.dl
            key={stage.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)] text-[13px]"
          >
            <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-6">
              <dt className="text-xs font-medium text-[var(--text-secondary)] sm:col-span-3">
                Enters
              </dt>
              <dd className="leading-[1.6] text-[var(--text-primary)] sm:col-span-9">
                {stage.enters}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-6">
              <dt className="text-xs font-medium text-[var(--text-secondary)] sm:col-span-3">
                Behavior
              </dt>
              <dd className="leading-[1.6] text-[var(--text-primary)] sm:col-span-9">
                {stage.runs}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-6">
              <dt className="text-xs font-medium text-[var(--text-secondary)] sm:col-span-3">
                Recorded locally
              </dt>
              <dd className="leading-[1.6] text-[var(--text-primary)] sm:col-span-9">
                {stage.records}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-6">
              <dt className="text-xs font-medium text-[var(--text-secondary)] sm:col-span-3">
                Boundary
              </dt>
              <dd className="leading-[1.6] text-[var(--text-secondary)] sm:col-span-9">
                {stage.boundary}
              </dd>
            </div>
          </motion.dl>
        </AnimatePresence>
      </section>

      {/* 2. Client Connection Generator (clean underline tabs + asymmetric 2-col split) */}
      <section className="space-y-8">
        <div>
          <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--text-primary)]">
            Client configuration
          </h2>
          <p className="mt-1.5 max-w-[60ch] text-[14px] leading-[1.6] text-[var(--text-secondary)]">
            Select a local client and adjust your paths to generate project-scoped setup commands or stdio JSON.
          </p>
        </div>

        {/* Unboxed underline client tabs with bare full-color original logos */}
        <div className="overflow-x-auto border-b border-[var(--border-hairline)]">
          <div className="flex min-w-max items-center gap-6" role="tablist" aria-label="MCP clients">
            {MCP_CLIENTS.map((item) => {
              const active = item.id === clientId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setClientId(item.id)}
                  className={`relative inline-flex items-center gap-2 pb-3.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <IntegrationLogo name={item.logoName} size="xs" />
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="mcp-client-underline"
                      transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[var(--text-primary)]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric 2-column generator (quiet left spec inputs + right output sheet) */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: Clean hairline form (no boxy toolbar) */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <div className="text-xs text-[var(--text-secondary)]">
                {client.tier} · {client.transport}
              </div>
              <p className="mt-2 text-[14px] leading-[1.6] text-[var(--text-primary)]">
                {client.summary}
              </p>
            </div>

            <div className="space-y-5 border-t border-[var(--border-hairline)] pt-5">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-[var(--text-secondary)]">Step</span>
                <div className="inline-flex items-center gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() => setMode('preview')}
                    className={`border-b pb-0.5 font-medium transition-colors cursor-pointer ${
                      mode === 'preview'
                        ? 'border-[var(--text-primary)] text-[var(--text-primary)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('apply')}
                    className={`border-b pb-0.5 font-medium transition-colors cursor-pointer ${
                      mode === 'apply'
                        ? 'border-[var(--text-primary)] text-[var(--text-primary)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Apply
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-[var(--text-secondary)]">System</span>
                <div className="inline-flex items-center gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() => setOs('unix')}
                    className={`border-b pb-0.5 font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      os === 'unix'
                        ? 'border-[var(--text-primary)] text-[var(--text-primary)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    macOS / Linux
                  </button>
                  <button
                    type="button"
                    onClick={() => setOs('windows')}
                    className={`border-b pb-0.5 font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      os === 'windows'
                        ? 'border-[var(--text-primary)] text-[var(--text-primary)]'
                        : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Windows
                  </button>
                </div>
              </div>

              <label className="block">
                <span className="block text-xs font-medium text-[var(--text-secondary)]">
                  Project path
                </span>
                <input
                  type="text"
                  value={projectPath}
                  onChange={(e) => setProjectPath(e.target.value)}
                  placeholder="."
                  className="mt-1.5 w-full border-b border-[var(--border-hairline)] bg-transparent pb-2 font-mono text-[13px] text-[var(--text-primary)] transition-colors focus:border-[var(--text-primary)] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-[var(--text-secondary)]">
                  SQLite ledger file
                </span>
                <input
                  type="text"
                  value={ledgerPath}
                  onChange={(e) => setLedgerPath(e.target.value)}
                  placeholder="./brapai.sqlite"
                  className="mt-1.5 w-full border-b border-[var(--border-hairline)] bg-transparent pb-2 font-mono text-[13px] text-[var(--text-primary)] transition-colors focus:border-[var(--text-primary)] focus:outline-none"
                />
              </label>
            </div>

            <p className="text-xs leading-[1.6] text-[var(--text-secondary)]">
              {mode === 'preview'
                ? 'Dry-run mode writes nothing to disk. Switch to Apply when ready to confirm.'
                : 'Explicitly writes project-scoped configuration only after you approve the command.'}
            </p>
          </div>

          {/* Right: Live snippet + flush example output */}
          <div className="space-y-0 lg:col-span-7">
            <CodeBlock
              code={activeCode}
              language={client.language}
              filename={client.filename}
              className="rounded-b-none border-b-0 bg-[var(--bg-secondary)]"
            />
            <div className="rounded-b-2xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-4 sm:px-5">
              <div className="mb-2 text-[11px] font-medium text-[var(--text-secondary)]">
                Example output · {mode === 'preview' ? 'dry-run' : 'after confirmation'}
              </div>
              <div className="space-y-1 overflow-x-auto font-mono text-xs leading-[1.65] text-[var(--text-secondary)]">
                {activeOutput.map((line) => (
                  <div key={line} className="whitespace-pre">
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Tool Policy Trace (Single unified split viewer, no card clones) */}
      <section className="space-y-6 border-t border-[var(--border-hairline)] pt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--text-primary)]">
              Policy evaluation examples
            </h2>
            <p className="mt-1.5 text-[14px] text-[var(--text-secondary)]">
              Simulated MCP request payloads alongside their deterministic gateway verdict.
            </p>
          </div>
          <span className="text-xs text-[var(--text-secondary)]">Local simulation</span>
        </div>

        {/* Underline scenario tabs */}
        <div className="overflow-x-auto border-b border-[var(--border-hairline)]">
          <div
            className="flex min-w-max items-center gap-6"
            role="tablist"
            aria-label="Simulated tool calls"
          >
            {TRACE_SCENARIOS.map((item) => {
              const active = item.name === scenarioName;
              return (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setScenarioName(item.name)}
                  className={`relative pb-3 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.name}
                  {active && (
                    <motion.span
                      layoutId="mcp-trace-underline"
                      transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[var(--text-primary)]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Unified split request / response sheet */}
        <div className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)]">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-[var(--border-hairline)] px-4 py-3 text-xs sm:px-5">
            <span className="text-[var(--text-secondary)]">
              Scope: <span className="text-[var(--text-primary)]">{scenario.scope}</span>
            </span>
            <span className="text-[var(--text-secondary)]">
              Verdict:{' '}
              <span className="font-medium text-[var(--text-primary)]">{scenario.outcome}</span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span>{scenario.outcomeNote}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            <div className="flex flex-col">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-2.5 sm:px-5">
                <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                  request.json
                </span>
                <InlineCopyButton text={scenario.requestJson} label="request.json" />
              </div>
              <HighlightedJsonPane code={scenario.requestJson} />
            </div>

            <div className="flex flex-col">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-2.5 sm:px-5">
                <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                  response.json
                </span>
                <InlineCopyButton text={scenario.responseJson} label="response.json" />
              </div>
              <HighlightedJsonPane code={scenario.responseJson} />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Clean cross-link to the full public metadata explorer */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-8">
        <div>
          <div className="text-sm font-medium text-[var(--text-primary)]">
            Looking for public machine-readable files?
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Browse live previews of /mcp.json, /install.json, /llms.txt, and sitemap files.
          </p>
        </div>
        <Link
          to="/docs?page=agent-readable"
          className="group inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70 whitespace-nowrap"
        >
          <span>Open agent metadata</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
            strokeWidth={1.6}
          />
        </Link>
      </div>
    </div>
  );
}
