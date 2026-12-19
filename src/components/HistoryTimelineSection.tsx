import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { HISTORY_TIMELINE } from '../data/siteData';

export function HistoryTimelineSection() {
  const [openId, setOpenId] = useState<string>('reviewed');

  return (
    <section className="mx-auto max-w-[1160px] px-5 py-24 sm:px-8 sm:py-32">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.12] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
            Every action has a history.
          </h2>
          <p className="mt-4 max-w-[38ch] text-[15px] leading-[1.6] text-[var(--text-secondary)]">
            Review tool calls, decisions and outcomes in one local execution history.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="relative">
            {HISTORY_TIMELINE.map((event, idx) => {
              const isOpen = openId === event.id;
              const isLast = idx === HISTORY_TIMELINE.length - 1;

              return (
                <div key={event.id} className="relative flex gap-5">
                  {/* Vertical connector + node */}
                  <div className="flex flex-col items-center pt-1.5">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full border transition-colors duration-150 ${
                        isOpen
                          ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-primary)]'
                      }`}
                    />
                    {!isLast && (
                      <span className="mt-2 h-full w-px bg-[var(--border-hairline)]" />
                    )}
                  </div>

                  {/* Expandable event */}
                  <div className={`flex-1 ${isLast ? 'pb-0' : 'pb-6'}`}>
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? '' : event.id)}
                      aria-expanded={isOpen}
                      className="group flex w-full items-start justify-between gap-4 rounded-xl border border-transparent p-2 -ml-2 -mt-2 text-left transition-colors duration-150 hover:bg-[var(--bg-secondary)] cursor-pointer"
                    >
                      <div>
                        <div className="flex items-baseline gap-3">
                          <span className="text-[15px] font-medium text-[var(--text-primary)]">
                            {event.title}
                          </span>
                          <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                            {event.timestamp}
                          </span>
                        </div>
                        <p className="mt-1 text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                          {event.summary}
                        </p>
                      </div>
                      <ChevronDown
                        className={`mt-1 h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-[var(--text-primary)]' : ''
                        }`}
                        strokeWidth={1.5}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                          className="mt-2 divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-4"
                        >
                          {event.details.map((row) => (
                            <div
                              key={row.label}
                              className="flex flex-col gap-0.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                            >
                              <span className="text-[var(--text-secondary)]">{row.label}</span>
                              <span className="font-mono text-[var(--text-primary)]">
                                {row.value}
                              </span>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
