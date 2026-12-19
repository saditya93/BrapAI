import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CLIENT_INTEGRATIONS, type VerificationTier } from '../data/siteData';
import { IntegrationLogo } from './IntegrationLogo';

const FEATURED_HOSTS = CLIENT_INTEGRATIONS.filter((i) => i.group === 'AI tools & editors');
const FRAMEWORK_STACK = ['LangChain', 'LangGraph', 'CrewAI', 'Pydantic AI', 'Python'];

const TIER_DOT: Record<VerificationTier, string> = {
  'Tested tool execution': 'bg-emerald-500',
  'Connection testing': 'bg-sky-500',
  'Configuration support': 'bg-amber-500',
  'Under evaluation': 'bg-zinc-400',
};

export function IntegrationsPreviewSection() {
  return (
    <section className="border-t border-[var(--border-hairline)]">
      <div className="mx-auto max-w-[1160px] px-5 py-24 sm:px-8 sm:py-32">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.12] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
              Works alongside your AI tools.
            </h2>
            <p className="mt-3 max-w-[46ch] text-[15px] leading-[1.6] text-[var(--text-secondary)]">
              Independent local integration across MCP clients and Python agent frameworks.
              No official partnerships implied.
            </p>
          </div>
          <Link
            to="/integrations"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70 whitespace-nowrap shrink-0"
          >
            <span>View all integrations</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_HOSTS.map((item) => (
            <Link
              key={item.name}
              to="/integrations"
              className="group flex flex-col justify-between gap-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-5 transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)]/50"
            >
              <div className="flex items-start justify-between gap-3">
                <IntegrationLogo
                  name={item.name}
                  size="md"
                  className="transition-transform duration-200 group-hover:scale-[1.05]"
                />
                <span
                  className={`mt-1.5 h-2 w-2 rounded-full ${TIER_DOT[item.tier]}`}
                  title={item.tier}
                  aria-label={item.tier}
                />
              </div>

              <div>
                <div className="text-[15px] font-medium text-[var(--text-primary)]">
                  {item.name}
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                  <span className="truncate">{item.tier}</span>
                  <span className="font-mono text-[10px] opacity-80 shrink-0">
                    {item.interface.split(' · ')[0]}
                  </span>
                </div>
              </div>
            </Link>
          ))}

          <Link
            to="/integrations"
            className="group flex flex-col justify-between gap-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)]/45 p-5 transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)]"
          >
            <div className="flex items-center -space-x-2">
              {FRAMEWORK_STACK.map((fw) => (
                <IntegrationLogo
                  key={fw}
                  name={fw}
                  size="sm"
                  className="ring-2 ring-[var(--bg-primary)] transition-transform duration-200 group-hover:translate-x-0.5"
                />
              ))}
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 text-[15px] font-medium text-[var(--text-primary)]">
                <span>10 Python frameworks</span>
                <ArrowUpRight className="h-4 w-4 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <div className="mt-1 text-xs text-[var(--text-secondary)]">
                Tested tool execution via Python SDK
              </div>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
