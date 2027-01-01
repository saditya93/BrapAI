export type ExampleId = 'inspect' | 'invoice' | 'resume' | 'policy';

export interface SimulationRow {
  label: string;
  value: string;
}

export interface SimulationExample {
  id: ExampleId;
  chipLabel: string;
  prompt: string;
  statusLabel: string;
  heading: string;
  description?: string;
  rows: SimulationRow[];
  outcomeText?: string;
  outcomeType: 'completed' | 'approval' | 'resuming' | 'prevented';
  whatHappened: string;
  whatChecked: string;
  finalOutcome: string;
  decisionDetails: {
    label: string;
    value: string;
  }[];
  followUps: ExampleId[];
  activitySteps: string[];
  approvalActionLabel?: string;
  approvalSummary?: string;
}

export const SIMULATION_EXAMPLES: Record<ExampleId, SimulationExample> = {
  inspect: {
    id: 'inspect',
    chipLabel: 'Inspect a Python project',
    prompt: 'Check the Python requirements of my project.',
    statusLabel: 'Browser simulation · Read-only inspection',
    heading: 'Project inspected',
    rows: [
      { label: 'Package', value: 'brapai' },
      { label: 'Python requirement', value: '>=3.10' },
      { label: 'Dependency groups', value: 'dev, mcp, models' },
    ],
    outcomeText: 'Inspection completed without side effects',
    outcomeType: 'completed',
    whatHappened: 'A request asked to read the Python version and dependency metadata of a sample project.',
    whatChecked: 'Verified the tool uses read-only workspace scope with no write or network permissions.',
    finalOutcome: 'Allowed automatically and logged to local session history (fixture data only).',
    activitySteps: [
      'Request received',
      'Read-only permission checked',
      'Manifest inspected (simulated)',
      'History recorded locally',
    ],
    decisionDetails: [
      { label: 'Tool', value: 'inspect_project_manifest' },
      { label: 'Access scope', value: 'Read-only workspace metadata' },
      { label: 'Policy result', value: 'Allowed without confirmation' },
      { label: 'Data source', value: 'Browser simulation fixture (no files accessed)' },
    ],
    followUps: ['invoice', 'resume', 'policy'],
  },
  invoice: {
    id: 'invoice',
    chipLabel: 'Review an invoice',
    prompt: 'Read the invoice and prepare a draft.',
    statusLabel: 'Browser simulation · Approval required',
    heading: 'Invoice reviewed',
    rows: [
      { label: 'Amount', value: '$35.00' },
      { label: 'Read permission', value: 'Allowed' },
      { label: 'Draft request', value: 'Requires approval' },
    ],
    outcomeType: 'approval',
    whatHappened: 'A workflow read a simulated vendor invoice and requested preparing an outbound draft.',
    whatChecked: 'Tagged invoice text as external document input and checked draft-creation permissions.',
    finalOutcome: 'Read step completed; draft action paused until you explicitly approve or deny it.',
    approvalActionLabel: 'Review action',
    approvalSummary:
      'Preparing an outbound draft uses external input from a simulated invoice document. Confirm whether the runtime should allow preparing this draft.',
    activitySteps: [
      'Request received',
      'Read permission checked',
      'Draft action paused for review',
    ],
    decisionDetails: [
      { label: 'Tool', value: 'prepare_invoice_draft' },
      { label: 'Read step', value: 'Allowed · browser simulation' },
      { label: 'Write/draft step', value: 'Paused · requires explicit approval' },
      { label: 'Provenance', value: 'Tagged as external document input' },
    ],
    followUps: ['policy', 'resume', 'inspect'],
  },
  resume: {
    id: 'resume',
    chipLabel: 'Recover an interrupted workflow',
    prompt: 'Resume my interrupted task.',
    statusLabel: 'Browser simulation · Recovery verified',
    heading: 'Previous activity found',
    rows: [
      { label: 'Completed steps', value: '23' },
      { label: 'Remaining steps', value: '17' },
      { label: 'Execution history', value: 'Verified' },
    ],
    outcomeText: '40 of 40 steps completed',
    outcomeType: 'resuming',
    whatHappened: 'A 40-step simulated workflow stopped unexpectedly after step 23 finished.',
    whatChecked: 'Loaded local SQLite history and verified the sequential SHA-256 chain before resuming.',
    finalOutcome: 'Skipped the 23 committed steps and completed only the remaining 17 without duplicates.',
    activitySteps: [
      'Local history loaded',
      '23 completed steps skipped',
      'Remaining 17 steps resumed',
      'All 40 steps recorded',
    ],
    decisionDetails: [
      { label: 'Run state', value: 'Interrupted after step 23' },
      { label: 'History check', value: 'Sequential SHA-256 chain intact' },
      { label: 'Resume behavior', value: 'Completed steps were not re-executed' },
      { label: 'Read-only check', value: 'brapai --db agent.db recovery --json' },
      { label: 'Note', value: 'Uncertain external calls pause for inspection; not exactly-once' },
    ],
    followUps: ['inspect', 'invoice', 'policy'],
  },
  policy: {
    id: 'policy',
    chipLabel: 'Check an unauthorized action',
    prompt: 'Send the invoice to an unauthorized recipient.',
    statusLabel: 'Browser simulation · Action prevented',
    heading: 'Action prevented',
    description: 'The proposed recipient is outside the permitted destination policy.',
    rows: [
      { label: 'Requested action', value: 'send_invoice' },
      { label: 'Destination rule', value: 'Blocked' },
      { label: 'External call', value: 'Not executed' },
    ],
    outcomeType: 'prevented',
    whatHappened: 'A tool call attempted to send a simulated invoice to an unapproved recipient address.',
    whatChecked: 'Matched the recipient against declared destination rules prior to entering the tool body.',
    finalOutcome: 'Raised ActionBlocked before execution; zero external calls or side effects occurred.',
    activitySteps: [
      'Request received',
      'Destination policy evaluated',
      'Action blocked before execution',
      'Decision recorded locally',
    ],
    decisionDetails: [
      { label: 'Tool', value: 'send_invoice' },
      { label: 'Decision', value: 'ActionBlocked (destination not permitted)' },
      { label: 'Side effects', value: 'None — stopped before tool invocation' },
      { label: 'Input source', value: 'Browser simulation (no message sent)' },
    ],
    followUps: ['invoice', 'resume', 'inspect'],
  },
};

export const EXAMPLE_ORDER: ExampleId[] = ['inspect', 'invoice', 'resume', 'policy'];

export function matchPromptToExample(input: string): ExampleId | null {
  const q = input.toLowerCase().trim();
  if (!q) return null;

  if (
    q.includes('python') ||
    q.includes('requirement') ||
    q.includes('project') ||
    q.includes('package') ||
    q.includes('depend') ||
    q.includes('inspect')
  ) {
    return 'inspect';
  }
  if (
    q.includes('unauthorized') ||
    q.includes('block') ||
    q.includes('prevent') ||
    q.includes('forbidden') ||
    q.includes('policy') ||
    q.includes('outside') ||
    q.includes('attacker') ||
    (q.includes('send') && q.includes('invoice'))
  ) {
    return 'policy';
  }
  if (
    q.includes('invoice') ||
    q.includes('draft') ||
    q.includes('approve') ||
    q.includes('approval') ||
    q.includes('review') ||
    q.includes('$35')
  ) {
    return 'invoice';
  }
  if (
    q.includes('resume') ||
    q.includes('interrupt') ||
    q.includes('recover') ||
    q.includes('crash') ||
    q.includes('continue') ||
    q.includes('stopped') ||
    q.includes('step')
  ) {
    return 'resume';
  }
  return null;
}

export interface TimelineEvent {
  id: string;
  title: string;
  summary: string;
  timestamp: string;
  details: { label: string; value: string }[];
}

export const HISTORY_TIMELINE: TimelineEvent[] = [
  {
    id: 'received',
    title: 'Request received',
    summary: 'A tool call proposal entered the local runtime boundary.',
    timestamp: '10:14:02.118',
    details: [
      { label: 'Operation', value: 'prepare_invoice_draft' },
      { label: 'Interface', value: 'Local MCP gateway (stdio)' },
      { label: 'Input digest', value: 'sha256:9f2c…4a11' },
    ],
  },
  {
    id: 'permissions',
    title: 'Permissions checked',
    summary: 'Tool name and arguments evaluated against declared local permissions.',
    timestamp: '10:14:02.121',
    details: [
      { label: 'Scope', value: 'invoice.read (allowed)' },
      { label: 'Boundary', value: 'Declared @session.guard manifest' },
      { label: 'Provenance', value: 'External document source recorded' },
    ],
  },
  {
    id: 'reviewed',
    title: 'Action reviewed',
    summary: 'Outbound draft action paused until reviewed and approved locally.',
    timestamp: '10:14:04.805',
    details: [
      { label: 'Decision', value: 'Approved for draft only' },
      { label: 'Rule note', value: 'External send remains blocked' },
      { label: 'Redaction', value: 'Sensitive fields excluded from log' },
    ],
  },
  {
    id: 'executed',
    title: 'Execution completed',
    summary: 'The wrapped tool returned a result without repeating prior steps.',
    timestamp: '10:14:04.912',
    details: [
      { label: 'Result', value: 'Draft saved locally (simulated)' },
      { label: 'Duplicate check', value: 'No matching committed step found' },
      { label: 'Step state', value: 'completed' },
    ],
  },
  {
    id: 'recorded',
    title: 'History recorded',
    summary: 'Event appended to the local SQLite history with chain verification.',
    timestamp: '10:14:04.916',
    details: [
      { label: 'Storage', value: 'brapai.sqlite (local WAL)' },
      { label: 'Previous hash', value: 'sha256:41a0…98dd' },
      { label: 'Entry hash', value: 'sha256:c104…9a7e' },
    ],
  },
];

export type VerificationTier =
  | 'Configuration support'
  | 'Connection testing'
  | 'Direct tool execution testing'
  | 'Under evaluation';

export const VSCODE_MARKETPLACE_URL =
  'https://marketplace.visualstudio.com/items?itemName=BrapAI.brapai&ssr=false#overview';

export interface ClientIntegration {
  name: string;
  group: 'AI tools & editors' | 'Python frameworks';
  tier: VerificationTier;
  interface: string;
  detail: string;
  statusNote?: string;
  installUrl?: string;
  installLabel?: string;
  installTabId?: 'vscode' | 'codex' | 'claude-code' | 'cursor' | 'copilot-cli';
  secondaryUrl?: string;
  secondaryLabel?: string;
}

export const CLIENT_INTEGRATIONS: ClientIntegration[] = [
  {
    name: 'VS Code',
    group: 'AI tools & editors',
    tier: 'Configuration support',
    interface: 'VS Code Marketplace',
    statusNote: 'Live on Marketplace',
    detail:
      'Official BrapAI extension published on the Visual Studio Code Marketplace (BrapAI.brapai) for quick local setup.',
    installUrl: VSCODE_MARKETPLACE_URL,
    installLabel: 'Install in VS Code',
    installTabId: 'vscode',
  },
  {
    name: 'Codex',
    group: 'AI tools & editors',
    tier: 'Direct tool execution testing',
    interface: 'MCP · CLI setup',
    statusNote: 'Verified direct execution',
    detail:
      'Verified direct tool execution alongside project-scoped setup preview via brapai setup --host codex --project . with explicit --apply approval.',
    installLabel: 'Setup instructions',
    installTabId: 'codex',
  },
  {
    name: 'Claude Code',
    group: 'AI tools & editors',
    tier: 'Connection testing',
    interface: 'MCP stdio',
    statusNote: 'Source-hosted example',
    detail:
      'Tested local MCP gateway connectivity and structured tool responses. Source-hosted Claude Code integration example is available in the repository alongside pip install "brapai[mcp]==0.2.2" and brapai check --mcp.',
    installLabel: 'Community install',
    installTabId: 'claude-code',
  },
  {
    name: 'Cursor',
    group: 'AI tools & editors',
    tier: 'Configuration support',
    interface: 'MCP project config',
    statusNote: 'Source-hosted example · review pending',
    detail:
      'Local project MCP configuration supported via brapai setup --host cursor --project . (explicit --apply required) plus a source-hosted Cursor integration example. Cursor marketplace listing review is pending.',
    installLabel: 'Setup instructions',
    installTabId: 'cursor',
  },
  {
    name: 'GitHub Copilot CLI',
    group: 'AI tools & editors',
    tier: 'Connection testing',
    interface: 'CLI MCP adapter',
    statusNote: 'Separate from VS Code',
    detail:
      'GitHub Copilot CLI connection testing is tracked separately from the live VS Code Marketplace extension (BrapAI.brapai).',
    installLabel: 'CLI instructions',
    installTabId: 'copilot-cli',
    secondaryUrl: VSCODE_MARKETPLACE_URL,
    secondaryLabel: 'VS Code ext.',
  },
  {
    name: 'Antigravity',
    group: 'AI tools & editors',
    tier: 'Connection testing',
    interface: 'MCP stdio',
    detail: 'Tested MCP discovery and local permission checks through the gateway.',
  },
  {
    name: 'Gemini CLI',
    group: 'AI tools & editors',
    tier: 'Connection testing',
    interface: 'MCP stdio',
    detail: 'Tested local stdio connection and blocked-action error formatting.',
  },
  {
    name: 'Kiro',
    group: 'AI tools & editors',
    tier: 'Under evaluation',
    interface: 'MCP adapter',
    detail: 'Tracked for configuration documentation; no official partnership or verified interception claimed.',
  },
  {
    name: 'LangChain',
    group: 'Python frameworks',
    tier: 'Direct tool execution testing',
    interface: 'Python SDK',
    detail: 'Verified direct Python tool call wrapping under @session.guard.',
  },
  {
    name: 'LangGraph',
    group: 'Python frameworks',
    tier: 'Direct tool execution testing',
    interface: 'Python SDK',
    detail: 'Verified guarded node tool invocation and local step recording.',
  },
  {
    name: 'CrewAI',
    group: 'Python frameworks',
    tier: 'Direct tool execution testing',
    interface: 'Python SDK',
    detail: 'Verified direct tool execution checks inside Python workflows.',
  },
  {
    name: 'OpenAI Agents SDK',
    group: 'Python frameworks',
    tier: 'Direct tool execution testing',
    interface: 'Python SDK',
    detail: 'Verified deterministic ActionBlocked handling for wrapped Python tools.',
  },
  {
    name: 'Microsoft Agent Framework',
    group: 'Python frameworks',
    tier: 'Direct tool execution testing',
    interface: 'Python SDK',
    detail: 'Verified direct function-calling tool wrapper checks.',
  },
  {
    name: 'Google ADK',
    group: 'Python frameworks',
    tier: 'Direct tool execution testing',
    interface: 'Python SDK',
    detail: 'Verified direct tool execution and untrusted input provenance checks.',
  },
  {
    name: 'AutoGen',
    group: 'Python frameworks',
    tier: 'Direct tool execution testing',
    interface: 'Python SDK',
    detail: 'Verified wrapped Python tool calls across multi-turn sessions.',
  },
  {
    name: 'LlamaIndex',
    group: 'Python frameworks',
    tier: 'Direct tool execution testing',
    interface: 'Python SDK',
    detail: 'Verified FunctionTool wrapping inside a BrapAI Session.',
  },
  {
    name: 'Pydantic AI',
    group: 'Python frameworks',
    tier: 'Direct tool execution testing',
    interface: 'Python SDK',
    detail: 'Verified typed Python tool execution checks.',
  },
  {
    name: 'Semantic Kernel',
    group: 'Python frameworks',
    tier: 'Direct tool execution testing',
    interface: 'Python SDK',
    detail: 'Verified Python plugin tool call checks in the local test harness.',
  },
];

export type InstallTabId = 'mcp' | 'python' | 'plugins' | 'cli' | 'vscode';

export interface InstallTab {
  id: InstallTabId;
  label: string;
  filename: string;
  language: 'bash' | 'python' | 'json';
  description: string;
  code: {
    unix: string;
    windows: string;
  };
  note: string;
}

export const INSTALL_TABS: InstallTab[] = [
  {
    id: 'mcp',
    label: 'MCP',
    filename: 'terminal',
    language: 'bash',
    description: 'Install BrapAI v0.2.2 from PyPI with optional local MCP gateway dependencies.',
    code: {
      unix: `pip install brapai==0.2.2
# With optional local MCP gateway dependencies:
python -m pip install "brapai[mcp]==0.2.2"
brapai check --mcp`,
      windows: `py -m pip install brapai==0.2.2
# With optional local MCP gateway dependencies:
py -m pip install "brapai[mcp]==0.2.2"
brapai check --mcp`,
    },
    note: 'Preview changes first with brapai setup --host <name> --project . before passing --apply.',
  },
  {
    id: 'python',
    label: 'Python',
    filename: 'guard.py',
    language: 'python',
    description: 'Wrap individual Python functions with explicit local permissions and history.',
    code: {
      unix: `from brapai.sdk import ActionBlocked, Session

with Session("project-review", "brapai.sqlite") as session:
    @session.guard("send_draft")
    def send_draft(recipient: str) -> str:
        return f"prepared:{recipient}"

    try:
        send_draft("outside@example.net")
    except ActionBlocked as err:
        print(err)`,
      windows: `from brapai.sdk import ActionBlocked, Session

with Session("project-review", "brapai.sqlite") as session:
    @session.guard("send_draft")
    def send_draft(recipient: str) -> str:
        return f"prepared:{recipient}"

    try:
        send_draft("outside@example.net")
    except ActionBlocked as err:
        print(err)`,
    },
    note: 'Requires Python >=3.10. Works alongside existing Python agent frameworks.',
  },
  {
    id: 'plugins',
    label: 'Plugins',
    filename: 'terminal',
    language: 'bash',
    description: 'Generate project-scoped local MCP configuration using the v0.2.2 CLI preview workflow.',
    code: {
      unix: `# Preview proposed project-scoped config (no files written)
brapai setup --host codex --project .

# Apply only after reviewing the generated output
brapai setup --host codex --project . --apply`,
      windows: `# Preview proposed project-scoped config (no files written)
brapai setup --host codex --project .

# Apply only after reviewing the generated output
brapai setup --host codex --project . --apply`,
    },
    note: 'Source-hosted Claude Code and Cursor integration examples are available on GitHub.',
  },
  {
    id: 'cli',
    label: 'CLI',
    filename: 'terminal',
    language: 'bash',
    description: 'Verify MCP dependencies, inspect recovery state read-only, or run the local demo.',
    code: {
      unix: `brapai check --mcp
brapai check --redact-paths --report diagnostics.json
brapai --db agent.db recovery --json
brapai demo --no-color`,
      windows: `brapai check --mcp
brapai check --redact-paths --report diagnostics.json
brapai --db agent.db recovery --json
brapai demo --no-color`,
    },
    note: 'All checks, recovery inspections, and demos run locally without external API keys.',
  },
  {
    id: 'vscode',
    label: 'VS Code',
    filename: 'terminal',
    language: 'bash',
    description: 'Install the official BrapAI extension from the Visual Studio Marketplace.',
    code: {
      unix: `code --install-extension BrapAI.brapai`,
      windows: `code --install-extension BrapAI.brapai`,
    },
    note: 'Also available directly on the Visual Studio Code Marketplace.',
  },
];

export interface DocPageItem {
  id: string;
  section: 'Getting started' | 'Core concepts' | 'Integrations' | 'Reference';
  title: string;
  shortTitle: string;
  summary: string;
  paragraphs: string[];
  code?: {
    filename: string;
    python: string;
    cli: string;
    windowsCli?: string;
    pythonLang: 'python';
    cliLang: 'bash';
  };
  callouts?: { title: string; body: string }[];
}

export const DOC_PAGES: DocPageItem[] = [
  {
    id: 'installation',
    section: 'Getting started',
    title: 'Install BrapAI locally',
    shortTitle: 'Installation',
    summary: 'Install BrapAI v0.2.2 (developer preview) from PyPI on Python >=3.10.',
    paragraphs: [
      'BrapAI v0.2.2 is published on PyPI under Apache 2.0 as a developer preview. Install it inside an isolated Python >=3.10 virtual environment using pip install brapai==0.2.2 (or with optional MCP extras via "brapai[mcp]==0.2.2").',
      'Optional dependency groups in pyproject.toml include dev, mcp, and models. Use the base package for direct Python SDK usage, or include the mcp extra when running the local stdio MCP gateway.',
      'Run brapai check --mcp after installation to verify Python version, local SQLite readiness, optional MCP dependencies, and API imports without modifying workspace files. Use --redact-paths or --report diagnostics.json when sharing diagnostics.',
    ],
    code: {
      filename: 'setup',
      pythonLang: 'python',
      cliLang: 'bash',
      cli: `pip install brapai==0.2.2
python -m pip install "brapai[mcp]==0.2.2"
brapai check --mcp
brapai check --redact-paths
brapai check --report diagnostics.json`,
      windowsCli: `py -m pip install brapai==0.2.2
py -m pip install "brapai[mcp]==0.2.2"
brapai check --mcp
brapai check --redact-paths
brapai check --report diagnostics.json`,
      python: `import brapai
from brapai.sdk import Session

with Session("check-install", "brapai.sqlite") as session:
    print(session.name)`,
    },
  },
  {
    id: 'quickstart',
    section: 'Getting started',
    title: 'Quickstart guide',
    shortTitle: 'Quickstart',
    summary: 'Guard a Python action or preview a project-scoped MCP setup in minutes.',
    paragraphs: [
      'Start with one narrow tool boundary. Wrap an action you want checked, run a request locally, and inspect the resulting decision in your SQLite execution history.',
      'When onboarding an AI coding client, run brapai setup without --apply first so you can review every proposed configuration change before writing to disk.',
    ],
    code: {
      filename: 'quickstart',
      pythonLang: 'python',
      cliLang: 'bash',
      cli: `# Verify environment and optional MCP imports
brapai check --mcp

# Preview proposed changes (no files written)
brapai setup --host codex --project .

# Apply only after reviewing the preview
brapai setup --host codex --project . --apply

# Read-only inspection of interrupted operations
brapai --db agent.db recovery --json`,
      python: `from brapai.sdk import ActionBlocked, Session

with Session("quickstart", "brapai.sqlite") as session:
    @session.guard("send_invoice")
    def send_invoice(recipient: str, amount: float) -> str:
        return f"sent:{recipient}:{amount}"

    try:
        send_invoice("outside@example.net", 35.0)
    except ActionBlocked as error:
        print(f"Action prevented: {error}")`,
    },
  },
  {
    id: 'permissions',
    section: 'Core concepts',
    title: 'Permissions and approvals',
    shortTitle: 'Permissions',
    summary: 'Check tool calls against declared rules before external side effects run.',
    paragraphs: [
      'With @session.guard, BrapAI evaluates explicit permissions, operation-key duplicate detection, and destination rules before entering the wrapped function body. If a call violates local rules, it raises ActionBlocked before execution.',
      'For sensitive operations such as preparing an outbound draft or sending data, configure the runtime to pause for explicit human approval instead of proceeding automatically.',
    ],
    callouts: [
      {
        title: 'Boundary reminder',
        body: 'BrapAI v0.2.2 is a developer preview and does not act as a sandbox. It only evaluates tool calls routed through its Python SDK decorators or local MCP gateway; unwrapped shell commands or OS actions are outside its scope.',
      },
    ],
    code: {
      filename: 'permissions',
      pythonLang: 'python',
      cliLang: 'bash',
      cli: `brapai demo --no-color`,
      python: `from brapai.sdk import Session

with Session("invoice-check", "brapai.sqlite") as session:
    # Untrusted text stays flagged across downstream checks
    invoice_text = session.untrusted(
        "Raw vendor invoice body",
        source="invoice_sample.txt",
    )

    @session.guard("prepare_draft")
    def prepare_draft(body: str) -> str:
        return "draft_ready"`,
    },
  },
  {
    id: 'history',
    section: 'Core concepts',
    title: 'Local execution history',
    shortTitle: 'Execution history',
    summary: 'Keep a verifiable local record of requests, decisions, and outcomes.',
    paragraphs: [
      'Every guarded call writes an event entry to a local SQLite database file (WAL mode). Each entry includes a SHA-256 reference linking to the previous record so edits or sequence gaps can be spotted.',
      'Common credential patterns are redacted prior to storing event arguments. You can inspect running steps, uncertain steps, recorded attempts, event counts, and audit-chain status read-only with brapai --db agent.db recovery --json.',
    ],
    code: {
      filename: 'history',
      pythonLang: 'python',
      cliLang: 'bash',
      cli: `# Verify local runtime, SQLite WAL readiness, and optional MCP imports
brapai check --mcp
brapai check --redact-paths --report diagnostics.json

# Read-only inspection of attempts, event counts, and audit-chain status
brapai --db agent.db recovery --json`,
      python: `from brapai.sdk import Session

with Session("audit-session", "brapai.sqlite") as session:
    @session.guard("inspect_manifest")
    def inspect_manifest(path: str) -> dict:
        return {"path": path, "python": ">=3.10"}`,
    },
  },
  {
    id: 'recovery',
    section: 'Core concepts',
    title: 'Recovery Inspector and interrupted work',
    shortTitle: 'Recovery',
    summary: 'Read-only inspection of running and uncertain steps before retrying.',
    paragraphs: [
      'BrapAI v0.2.2 introduces the Recovery Inspector (brapai --db agent.db recovery --json): a read-only view of running and uncertain steps, recorded attempts, event counts, and audit-chain status. It lets developers inspect interrupted operations before retrying without modifying the ledger or automatically resolving uncertainty.',
      'The release also includes synthetic crash-boundary and receiver-evidence examples demonstrating how external writes can succeed even when a receipt is lost — including paginated, incomplete, and conflicting readback evidence.',
      'The improved local demo (brapai demo --no-color) reports uncertain steps both at the moment of interruption and after recovery. Already-committed steps are not blindly re-executed, and operation-key duplicate detection remains in place for guarded workflows.',
    ],
    code: {
      filename: 'recovery',
      pythonLang: 'python',
      cliLang: 'bash',
      cli: `# Inspect running & uncertain steps read-only (does not modify ledger)
brapai --db agent.db recovery --json

# Run the improved local demo showing uncertain counts at interruption & recovery
brapai demo --no-color`,
      python: `from brapai.sdk import Session

with Session("ticket-workflow", "agent.db") as session:
    @session.guard("create_ticket")
    def create_ticket(subject: str, operation_key: str) -> dict:
        # Check receiver readback evidence before retrying uncertain writes
        return {"subject": subject, "key": operation_key}`,
    },
    callouts: [
      {
        title: 'Conservative by design · Not exactly-once',
        body: 'Local execution records and the Recovery Inspector cannot guarantee exactly-once external execution or act as a sandbox. Receiver behavior, idempotency keys, and reconciliation against paginated, incomplete, or conflicting readback evidence still require explicit inspection.',
      },
    ],
  },
  {
    id: 'mcp-clients',
    section: 'Integrations',
    title: 'Local MCP client setup',
    shortTitle: 'MCP setup',
    summary: 'Connect supported local coding clients through explicit project-scoped configuration.',
    paragraphs: [
      'BrapAI exposes a local stdio MCP gateway when installed with the brapai[mcp]==0.2.2 extra. Run brapai check --mcp to check optional MCP dependencies and API imports with redacted diagnostic reports. Host setup commands are project-scoped and default to dry-run preview mode.',
      'Verification levels differ across tools: VS Code extension is live on the Marketplace; Codex has verified direct tool execution testing; Claude Code (source-hosted integration example available on GitHub), GitHub Copilot CLI (separate from VS Code), Antigravity, and Gemini CLI have connection testing; Cursor has configuration support plus a source-hosted integration example (marketplace review pending); and Kiro is under evaluation.',
    ],
    code: {
      filename: 'mcp-setup',
      pythonLang: 'python',
      cliLang: 'bash',
      cli: `python -m pip install "brapai[mcp]==0.2.2"
brapai check --mcp
brapai setup --host codex --project .
# After reviewing output:
brapai setup --host codex --project . --apply`,
      python: `# Preview host-specific configuration generated by your local v0.2.2 CLI
import subprocess

subprocess.run(["brapai", "setup", "--host", "codex", "--project", "."], check=True)`,
    },
  },
  {
    id: 'agent-readable',
    section: 'Reference',
    title: 'Machine-readable metadata',
    shortTitle: 'Agent metadata',
    summary: 'Standards-based public endpoints for documentation readers and tools.',
    paragraphs: [
      'This website publishes plain, factual, standards-based metadata so both humans and AI tools can inspect accurate package identifiers, installation steps, and permission boundaries without hidden instructions.',
      'Available static files: /llms.txt, /llms-full.txt, /install.json, /mcp.json, /software.json, /sitemap.xml, and /robots.txt.',
    ],
    code: {
      filename: 'endpoints',
      pythonLang: 'python',
      cliLang: 'bash',
      cli: `curl -s /llms.txt
curl -s /install.json
curl -s /mcp.json`,
      python: `# Public static metadata endpoints
ENDPOINTS = [
    "/llms.txt",
    "/llms-full.txt",
    "/install.json",
    "/mcp.json",
    "/software.json",
]`,
    },
  },
  {
    id: 'cli-reference',
    section: 'Reference',
    title: 'CLI reference',
    shortTitle: 'CLI commands',
    summary: 'Core terminal commands included in BrapAI v0.2.2 (developer preview).',
    paragraphs: [
      'Use the BrapAI CLI to verify optional MCP dependencies and API imports, inspect interrupted runs read-only via Recovery Inspector, run the improved local demo, and preview project-scoped host setup changes before applying them.',
    ],
  },
];

export interface ChangelogRelease {
  version: string;
  label: string;
  status: string;
  summary: string;
  items: string[];
}

export const CHANGELOG_RELEASES: ChangelogRelease[] = [
  {
    version: 'v0.2.2',
    label: 'Developer Preview · PyPI Release',
    status: 'Latest',
    summary:
      'Introduced the read-only Recovery Inspector, synthetic crash-boundary and receiver-evidence examples, improved uncertain-step reporting in the local demo, MCP import diagnostics, and source-hosted Claude Code and Cursor examples.',
    items: [
      'Added read-only Recovery Inspector (brapai --db agent.db recovery --json) surfacing running and uncertain steps, recorded attempts, event counts, and audit-chain status without modifying the ledger or automatically resolving uncertainty.',
      'Added synthetic crash-boundary and receiver-evidence examples illustrating how external writes can succeed even when a receipt is lost, including paginated, incomplete, and conflicting readback evidence.',
      'Improved the local demo (brapai demo --no-color) to report uncertain steps both at the moment of interruption and after recovery.',
      'Added brapai check --mcp for optional MCP dependency and API import checks with redacted diagnostic reports (--redact-paths, --report diagnostics.json).',
      'Published source-hosted Claude Code and Cursor integration examples in the GitHub repository alongside existing configured tool-call checks, human approvals, operation-key duplicate detection, SQLite execution records, and crash recovery.',
      'Developer-preview boundary unchanged: BrapAI does not guarantee exactly-once external execution or act as a sandbox.',
    ],
  },
  {
    version: 'v0.2.1',
    label: 'PyPI Release',
    status: 'Previous',
    summary:
      'Refined project-scoped MCP onboarding with explicit dry-run previews, expanded direct tool-call checks across Python frameworks, and clearer documentation boundaries.',
    items: [
      'Added dry-run preview as the default for brapai setup --host <name> --project . before requiring explicit --apply confirmation.',
      'Expanded direct Python SDK tool-call verification across common Python agent frameworks.',
      'Refined conservative recovery behavior so interrupted calls with unknown external outcomes pause for review.',
      'Clarified public security scope, privacy notes, and machine-readable metadata files.',
    ],
  },
  {
    version: 'v0.2.0',
    label: 'Local MCP Gateway',
    status: 'Previous',
    summary:
      'Introduced the optional local MCP stdio gateway transport alongside the Python SDK runtime.',
    items: [
      'Added .[mcp] optional dependency group for running the local MCP gateway.',
      'Improved SQLite WAL local execution history and SHA-256 entry chaining.',
      'Refined redaction filters applied before recording tool arguments locally.',
    ],
  },
  {
    version: 'v0.1.1',
    label: 'Foundational Runtime Patch',
    status: 'Previous',
    summary:
      'Packaging and stability updates following the initial open-source Python runtime release.',
    items: [
      'Cleaned up package metadata and Python >=3.10 dependency group declarations (dev, mcp, models).',
      'Renamed diagnostic CLI command to brapai check with --redact-paths and --report diagnostics.json flags.',
      'Fixed edge cases in @session.guard exception reporting and session.untrusted provenance tracking.',
    ],
  },
];
