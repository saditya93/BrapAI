import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CLIENT_INTEGRATIONS } from '../data/siteData';

const FEATURED_HOSTS = CLIENT_INTEGRATIONS.filter((i) => i.group === 'AI tools & editors');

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

        <div className="mt-12 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
          {FEATURED_HOSTS.map((item) => (
            <div
              key={item.name}
              className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-center sm:gap-4"
            >
              <div className="text-[15px] font-medium text-[var(--text-primary)] sm:col-span-3">
                {item.name}
              </div>
              <div className="font-mono text-xs text-[var(--text-secondary)] sm:col-span-3">
                {item.interface}
              </div>
              <div className="text-xs text-[var(--text-secondary)] sm:col-span-6 sm:text-right">
                {item.tier}
              </div>
            </div>
          ))}

          <div className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-center sm:gap-4">
            <div className="text-[15px] font-medium text-[var(--text-primary)] sm:col-span-3">
              Python agent frameworks
            </div>
            <div className="font-mono text-xs text-[var(--text-secondary)] sm:col-span-3">
              Python SDK
            </div>
            <div className="text-xs text-[var(--text-secondary)] sm:col-span-6 sm:text-right">
              Tested tool execution (10 frameworks in direct-call harness)
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
