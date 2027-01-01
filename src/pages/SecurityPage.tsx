import React from 'react';

const PRINCIPLES = [
  {
    title: 'Permissions before execution',
    body: 'Wrapped Python functions and local MCP tools are evaluated against explicit local rules before running. Disallowed calls raise ActionBlocked before the function body executes.',
  },
  {
    title: 'Local-first storage',
    body: 'Execution history is stored in a local SQLite database file configured by the developer, using SHA-256 chaining between consecutive entries so edits or gaps can be detected.',
  },
  {
    title: 'Redaction before recording',
    body: 'Common credential patterns are redacted prior to writing event arguments into local execution history.',
  },
  {
    title: 'Read-only recovery inspection',
    body: 'brapai --db agent.db recovery --json surfaces running and uncertain steps, recorded attempts, event counts, and audit-chain status without modifying the SQLite ledger or automatically resolving uncertainty.',
  },
  {
    title: 'Explicit host consent',
    body: 'brapai setup defaults to dry-run preview mode. Project-scoped configuration files are only modified when the developer explicitly passes --apply.',
  },
];

const LIMITATIONS = [
  'BrapAI v0.2.2 is a developer preview. Do not treat it as a complete sandbox or universal security boundary across arbitrary host environments.',
  'BrapAI only evaluates tool calls routed through its Python SDK decorators (@session.guard) or local MCP gateway. It does not automatically intercept arbitrary native shell commands or OS actions.',
  'Local history, operation-key duplicate detection, and the Recovery Inspector cannot guarantee exactly-once external execution across third-party APIs that lack idempotency keys.',
  'External writes can succeed even when a receipt is lost; paginated, incomplete, or conflicting readback evidence must be inspected before retrying uncertain steps.',
];

export function SecurityPage() {
  return (
    <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="max-w-2xl">
        <div className="text-xs font-medium text-[var(--text-secondary)]">
          Security &amp; scope · v0.2.2 · Developer preview
        </div>
        <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] leading-[1.08] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
          Permissions, privacy and limitations.
        </h1>
        <p className="mt-4 text-[15px] leading-[1.6] text-[var(--text-secondary)]">
          A straightforward summary of what BrapAI checks locally, what stays on your machine and
          where its boundaries end.
        </p>
      </div>

      <div className="mt-14 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
        {PRINCIPLES.map((item) => (
          <div
            key={item.title}
            className="grid grid-cols-1 gap-3 py-8 md:grid-cols-12 md:gap-8"
          >
            <h2 className="text-[16px] font-medium text-[var(--text-primary)] md:col-span-4">
              {item.title}
            </h2>
            <p className="text-[15px] leading-[1.65] text-[var(--text-secondary)] md:col-span-8">
              {item.body}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-14 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-6 sm:p-8">
        <h2 className="text-lg font-medium tracking-[-0.02em] text-[var(--text-primary)]">
          Explicit limitations
        </h2>
        <ul className="mt-5 space-y-3 text-[14px] leading-[1.65] text-[var(--text-secondary)]">
          {LIMITATIONS.map((text) => (
            <li key={text} className="flex gap-3">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--text-secondary)]" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10 text-xs text-[var(--text-secondary)]">
        No telemetry or automatic external reporting is included in the local runtime.
      </div>
    </div>
  );
}
