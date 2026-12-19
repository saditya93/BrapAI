import React, { useState } from 'react';
import { CLIENT_INTEGRATIONS, type VerificationTier } from '../data/siteData';

const FILTERS: Array<'All' | VerificationTier> = [
  'All',
  'Configuration support',
  'Connection testing',
  'Tested tool execution',
  'Under evaluation',
];

export function IntegrationsPage() {
  const [filter, setFilter] = useState<'All' | VerificationTier>('All');

  const visible =
    filter === 'All'
      ? CLIENT_INTEGRATIONS
      : CLIENT_INTEGRATIONS.filter((i) => i.tier === filter);

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="max-w-2xl">
        <div className="text-xs font-medium text-[var(--text-secondary)]">
          Integrations · v0.2.1 preview
        </div>
        <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] leading-[1.08] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
          Works alongside your AI tools.
        </h1>
        <p className="mt-4 text-[15px] leading-[1.6] text-[var(--text-secondary)]">
          Each integration lists its current verification level. BrapAI is an independent
          open-source project and does not imply official partnerships with any listed tool or vendor.
        </p>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="mt-10 flex flex-wrap gap-2">
        {FILTERS.map((item) => {
          const active = filter === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                active
                  ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)] text-[var(--accent-contrast)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>

      <div className="mt-10 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
        {visible.map((item) => (
          <div
            key={item.name}
            className="grid grid-cols-1 gap-3 py-5 md:grid-cols-12 md:items-start md:gap-6"
          >
            <div className="md:col-span-3">
              <div className="text-[15px] font-medium text-[var(--text-primary)]">{item.name}</div>
              <div className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                {item.interface}
              </div>
            </div>
            <div className="text-[14px] leading-[1.6] text-[var(--text-secondary)] md:col-span-6">
              {item.detail}
            </div>
            <div className="text-xs text-[var(--text-primary)] md:col-span-3 md:text-right">
              {item.tier}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-6">
        <div className="text-sm font-medium text-[var(--text-primary)]">
          Understanding verification levels
        </div>
        <div className="mt-4 grid grid-cols-1 gap-6 text-[13px] leading-[1.6] text-[var(--text-secondary)] sm:grid-cols-3">
          <div>
            <div className="font-medium text-[var(--text-primary)]">Configuration support</div>
            <p className="mt-1">
              Project-scoped setup preview and explicit <span className="font-mono">--apply</span>{' '}
              config generation.
            </p>
          </div>
          <div>
            <div className="font-medium text-[var(--text-primary)]">Connection testing</div>
            <p className="mt-1">
              Verified local MCP stdio handshake and structured tool responses.
            </p>
          </div>
          <div>
            <div className="font-medium text-[var(--text-primary)]">Tested tool execution</div>
            <p className="mt-1">
              Verified direct Python SDK tool wrapping inside the local test harness.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
