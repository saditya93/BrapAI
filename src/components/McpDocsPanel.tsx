import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  FileJson,
  Shield,
  Terminal,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CodeBlock } from './CodeBlock';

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
    tier: 'Configuration support',
    transport: 'MCP stdio · CLI setup',
    filename: 'terminal',
    language: 'bash',
    summary: 'Project-scoped setup preview and explicit registration via brapai setup.',
    getPreviewCode: ({ project, pyCmd }) => `${pyCmd} -m pip install -e ".[mcp]"
brapai setup --host codex --project ${project}`,
    getApplyCode: ({ project, ledger }) => `# Run only after reviewing the dry-run preview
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
      '[check]  python>=3.10 ok · sqlite_wal ok · mcp ok',
    ],
  },
  {
    id: 'claude-code',
    label: 'Claude Code',
    tier: 'Connection testing',
    transport: 'MCP stdio',
    filename: 'claude-mcp.sh',
    language: 'bash',
    summary: 'Connect the local BrapAI stdio gateway inside your project scope.',
    getPreviewCode: ({ ledger, pyCmd }) => `${pyCmd} -m pip install -e ".[mcp]"
# Preview local gateway startup flags
brapai check`,
    getApplyCode: ({ ledger }) => `# Register local stdio MCP server in Claude Code
claude mcp add brapai -- brapai mcp serve --ledger ${ledger}`,
    outputPreview: () => [
      '[check] python>=3.10 ok · sqlite_wal ok · mcp ok',
      '[note]   review scope before registering with your client.',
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
    tier: 'Configuration support',
    transport: 'MCP project config',
    filename: '.cursor/mcp.json',
    language: 'json',
    summary: 'Example project-scoped MCP server entry for local Cursor configuration.',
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
      '[note]    restart or reload your MCP client to discover tools.',
    ],
  },
  {
    id: 'gemini-cli',
    label: 'Gemini CLI',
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
    getApplyCode: ({ project }) => `# Verify local environment before connecting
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
    outputApply: () => [
      '[check] python>=3.10 ok · sqlite_wal ok · mcp ok',
    ],
  },
  {
    id: 'python',
    label: 'Python SDK',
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

const ARCH_STAGES = [
  {
    id: 'client',
    step: '01',
    title: 'AI Client',
    subtitle: 'Codex · Claude Code · Cursor · SDK',
    description:
      'Your local coding client or Python agent proposes a tool call. BrapAI runs alongside it without replacing the model.',
  },
  {
    id: 'gateway',
    step: '02',
    title: 'BrapAI Local Gateway',
    subtitle: 'stdio · permissions · redaction · SQLite',
    description:
      'Checks declared permissions, flags untrusted inputs, redacts common secret patterns and writes the decision to your local SQLite history.',
  },
  {
    id: 'tool',
    step: '03',
    title: 'Guarded Tool',
    subtitle: 'Allow · Pause for review · Block',
    description:
      'Only approved calls enter the wrapped tool body. Blocked calls stop before execution, and interrupted external steps pause for review.',
  },
];

interface SampleTool {
  name: string;
  permission: string;
  outcome: 'Allowed' | 'Requires review' | 'Blocked';
  requestJson: string;
  responseJson: string;
}

const SAMPLE_TOOLS: SampleTool[] = [
  {
    name: 'inspect_project_manifest',
    permission: 'Read-only metadata',
    outcome: 'Allowed',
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
    permission: 'External document input',
    outcome: 'Requires review',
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
    permission: 'Destination policy',
    outcome: 'Blocked',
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

const METADATA_ENDPOINTS = [
  { label: 'llms.txt', path: '/llms.txt', desc: 'Concise documentation summary' },
  { label: 'llms-full.txt', path: '/llms-full.txt', desc: 'Consolidated public reference' },
  { label: 'mcp.json', path: '/mcp.json', desc: 'Local MCP transport & permissions' },
  { label: 'install.json', path: '/install.json', desc: 'Source installation commands' },
];

export function McpDocsPanel() {
  const [clientId, setClientId] = useState<McpClientId>('codex');
  const [mode, setMode] = useState<'preview' | 'apply'>('preview');
  const [os, setOs] = useState<'unix' | 'windows'>('unix');
  const [projectPath, setProjectPath] = useState('.');
  const [ledgerPath, setLedgerPath] = useState('./brapai.sqlite');
  const [activeStage, setActiveStage] = useState('gateway');
  const [activeToolName, setActiveToolName] = useState(SAMPLE_TOOLS[0].name);
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);

  const client = MCP_CLIENTS.find((c) => c.id === clientId) || MCP_CLIENTS[0];
  const stage = ARCH_STAGES.find((s) => s.id === activeStage) || ARCH_STAGES[1];
  const tool = SAMPLE_TOOLS.find((t) => t.name === activeToolName) || SAMPLE_TOOLS[0];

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

  const handleCopyPath = async (path: string) => {
    const fullUrl =
      typeof window !== 'undefined' ? `${window.location.origin}${path}` : path;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedEndpoint(path);
      setTimeout(() => setCopiedEndpoint(null), 1600);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  return (
    <div className="space-y-12">
      {/* 1. Interactive Local Architecture Flow (Source -> Layer In-Between -> Tool) */}
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
          <div className="text-xs font-medium text-[var(--text-primary)]">
            How the local MCP gateway fits in
          </div>
          <div className="font-mono text-[11px] text-[var(--text-secondary)]">
            Click a stage to inspect
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-stretch">
          {ARCH_STAGES.map((item, idx) => {
            const selected = activeStage === item.id;
            return (
              <React.Fragment key={item.id}>
                <button
                  type="button"
                  onClick={() => setActiveStage(item.id)}
                  className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors duration-150 cursor-pointer ${
                    selected
                      ? 'border-[var(--text-primary)] bg-[var(--bg-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-primary)]/50 hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    {item.step}
                  </span>
                  <span className="mt-1.5 text-sm font-medium text-[var(--text-primary)]">
                    {item.title}
                  </span>
                  <span className="mt-1 text-xs text-[var(--text-secondary)]">
                    {item.subtitle}
                  </span>
                </button>
                {idx < ARCH_STAGES.length - 1 && (
                  <div className="hidden md:flex items-center justify-center text-[var(--text-secondary)]">
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={stage.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 flex items-start gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4 text-[13px] leading-[1.6] text-[var(--text-secondary)]"
          >
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-primary)]" strokeWidth={1.5} />
            <div>
              <span className="font-medium text-[var(--text-primary)]">{stage.title}: </span>
              {stage.description}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 2. Scalar-Style Interactive Client Connection Workbench */}
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
              Connect a local client
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Choose your client to generate copy-ready local stdio configuration and preview commands.
            </p>
          </div>
          <span className="font-mono text-xs text-[var(--text-secondary)]">
            {client.tier}
          </span>
        </div>

        {/* Client selector tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-1.5">
          {MCP_CLIENTS.map((item) => {
            const active = item.id === clientId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setClientId(item.id)}
                className={`relative rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Live parameter toolbar: Mode + OS + editable local paths */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
              Step mode
            </label>
            <div className="inline-flex w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-0.5">
              <button
                type="button"
                onClick={() => setMode('preview')}
                className={`flex-1 rounded-md py-1 text-xs font-medium transition-colors cursor-pointer ${
                  mode === 'preview'
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Preview
              </button>
              <button
                type="button"
                onClick={() => setMode('apply')}
                className={`flex-1 rounded-md py-1 text-xs font-medium transition-colors cursor-pointer ${
                  mode === 'apply'
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Apply
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-medium text-[var(--text-secondary)]">
              Operating system
            </label>
            <div className="inline-flex w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-0.5">
              <button
                type="button"
                onClick={() => setOs('unix')}
                className={`flex-1 rounded-md py-1 text-xs font-medium transition-colors cursor-pointer ${
                  os === 'unix'
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                macOS / Linux
              </button>
              <button
                type="button"
                onClick={() => setOs('windows')}
                className={`flex-1 rounded-md py-1 text-xs font-medium transition-colors cursor-pointer ${
                  os === 'windows'
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Windows
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="mcp-project-path"
              className="block text-[11px] font-medium text-[var(--text-secondary)]"
            >
              Project path
            </label>
            <input
              id="mcp-project-path"
              type="text"
              value={projectPath}
              onChange={(e) => setProjectPath(e.target.value)}
              placeholder="."
              className="h-[30px] w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="mcp-ledger-path"
              className="block text-[11px] font-medium text-[var(--text-secondary)]"
            >
              Local ledger file
            </label>
            <input
              id="mcp-ledger-path"
              type="text"
              value={ledgerPath}
              onChange={(e) => setLedgerPath(e.target.value)}
              placeholder="./brapai.sqlite"
              className="h-[30px] w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-2.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
            />
          </div>
        </div>

        <p className="text-[13px] text-[var(--text-secondary)]">
          {client.summary} · Transport: <span className="font-mono text-[var(--text-primary)]">{client.transport}</span>
        </p>

        {/* Syntax-highlighted config / command block */}
        <CodeBlock
          code={activeCode}
          language={client.language}
          filename={client.filename}
        />

        {/* Sample local output preview */}
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-4">
          <div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-[var(--text-secondary)]">
            <Terminal className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Example output ({mode === 'preview' ? 'dry-run preview' : 'after confirmation'})</span>
          </div>
          <div className="space-y-1 font-mono text-xs leading-[1.6] text-[var(--text-secondary)]">
            {activeOutput.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Interactive Tool Call Inspector (Simulated MCP Payload & Verdict) */}
      <div className="space-y-4 border-t border-[var(--border-hairline)] pt-10">
        <div>
          <h2 className="text-xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
            Inspect tool evaluations
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            See example MCP request payloads and deterministic policy responses (local simulation).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {SAMPLE_TOOLS.map((item) => {
            const active = item.name === activeToolName;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => setActiveToolName(item.name)}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)]">
          <span>
            Rule scope: <span className="text-[var(--text-primary)]">{tool.permission}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Outcome: <span className="font-medium text-[var(--text-primary)]">{tool.outcome}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <CodeBlock code={tool.requestJson} language="json" filename="request.json" />
          <CodeBlock code={tool.responseJson} language="json" filename="response.json" />
        </div>
      </div>

      {/* 4. Agent-Readable Public Endpoints */}
      <div className="space-y-4 border-t border-[var(--border-hairline)] pt-10">
        <div className="flex items-center gap-2">
          <FileJson className="h-4 w-4 text-[var(--text-primary)]" strokeWidth={1.5} />
          <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--text-primary)]">
            Agent-readable metadata
          </h2>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">
          Plain, standards-based documentation files published alongside this site. No hidden instructions.
        </p>

        <div className="divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)]">
          {METADATA_ENDPOINTS.map((ep) => {
            const copied = copiedEndpoint === ep.path;
            return (
              <div
                key={ep.path}
                className="flex items-center justify-between gap-4 px-4 py-3 text-xs"
              >
                <div className="min-w-0">
                  <a
                    href={ep.path}
                    className="font-mono font-medium text-[var(--text-primary)] hover:underline"
                  >
                    {ep.path}
                  </a>
                  <span className="ml-3 hidden text-[var(--text-secondary)] sm:inline">
                    {ep.desc}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyPath(ep.path)}
                  className="inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-interactive)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Copy URL</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
