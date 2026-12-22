import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface ValidationItem {
  id: string;
  metric: string;
  label: string;
  scope: string;
  method: string;
}

const VALIDATION_ITEMS: ValidationItem[] = [
  {
    id: 'tests',
    metric: '172',
    label: 'tests passed',
    scope: 'Automated unit & integration suite',
    method:
      'Executed locally on Windows using the repository test suite covering @session.guard enforcement, ActionBlocked decisions, untrusted input tagging, SQLite WAL history chaining, redaction filters, and CLI setup previews.',
  },
  {
    id: 'recovery',
    metric: '1,000',
    label: 'simulated crash-recovery trials',
    scope: 'Interrupted workflow fault injection',
    method:
      'Simulated mid-run interruptions against a local SQLite WAL ledger to verify completed steps are not blindly re-executed and in-flight calls with unknown external outcomes halt for manual review.',
  },
  {
    id: 'perf',
    metric: '10,000-event',
    label: 'performance sanity test passed',
    scope: 'Local append & integrity check',
    method:
      'Appended and verified a sequential 10,000-event chain in a single local Windows development SQLite file as a baseline sanity check. Actual throughput varies by hardware, disk speed, and workload size.',
  },
  {
    id: 'formats',
    metric: '7',
    label: 'host configuration formats tested',
    scope: 'Dry-run schema & setup checks',
    method:
      'Validated configuration formatting and dry-run generation across the 7 listed AI tool and editor targets. Formatting checks do not guarantee full end-to-end interception inside every third-party host.',
  },
];

export function ValidationSection() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleItem = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      aria-labelledby="validation-heading"
      className="border-t border-[var(--border-hairline)]"
    >
      <div className="mx-auto max-w-[1160px] px-5 py-24 sm:px-8 sm:py-28">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Technical validation · Windows development environment
            </div>
            <h2
              id="validation-heading"
              className="mt-2 text-[clamp(1.65rem,2.8vw,2.25rem)] leading-[1.12] font-medium tracking-[-0.03em] text-[var(--text-primary)]"
            >
              Verified in local development runs.
            </h2>
          </div>
          <p className="max-w-[38ch] text-xs leading-[1.6] text-[var(--text-secondary)] sm:text-right">
            Scoped development checks only — not production guarantees, adoption figures, or
            complete host compatibility claims.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--border-hairline)] sm:grid-cols-2 lg:grid-cols-4">
          {VALIDATION_ITEMS.map((item) => {
            const isOpen = expandedId === item.id;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between bg-[var(--bg-primary)] p-5 sm:p-6"
              >
                <div>
                  <div className="font-mono text-[clamp(1.5rem,2.4vw,1.9rem)] font-medium leading-none tracking-[-0.03em] text-[var(--text-primary)] tabular-nums">
                    {item.metric}
                  </div>
                  <div className="mt-2.5 text-[14px] font-medium leading-[1.35] text-[var(--text-primary)]">
                    {item.label}
                  </div>
                  <div className="mt-1 text-xs text-[var(--text-secondary)]">{item.scope}</div>
                </div>

                <div className="mt-5 border-t border-[var(--border-hairline)] pt-3">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`validation-detail-${item.id}`}
                    onClick={() => toggleItem(item.id)}
                    className="inline-flex w-full items-center justify-between gap-2 text-left text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <span>{isOpen ? 'Hide method' : 'Verification method'}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      strokeWidth={1.6}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`validation-detail-${item.id}`}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pt-3 text-[12px] leading-[1.6] text-[var(--text-secondary)]">
                          {item.method}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
