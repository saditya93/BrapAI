import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Pause, Play, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';

type RecoveryPhase = 'interrupted' | 'resuming' | 'completed';

export function RecoverySection() {
  const [phase, setPhase] = useState<RecoveryPhase>('interrupted');
  const [step, setStep] = useState(23);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimer();
  }, []);

  const handleResume = () => {
    clearTimer();
    setPhase('resuming');
    setStep((prev) => (prev >= 40 ? 23 : prev));

    timerRef.current = window.setInterval(() => {
      setStep((curr) => {
        if (curr >= 40) {
          clearTimer();
          setPhase('completed');
          return 40;
        }
        const next = Math.min(40, curr + 1);
        if (next === 40) {
          clearTimer();
          setPhase('completed');
        }
        return next;
      });
    }, 85);
  };

  const handleStop = () => {
    clearTimer();
    setPhase('interrupted');
  };

  const handleReset = () => {
    clearTimer();
    setStep(23);
    setPhase('interrupted');
  };

  const pct = (step / 40) * 100;

  return (
    <section className="border-t border-[var(--border-hairline)]">
      <div className="mx-auto max-w-[1160px] px-5 py-24 sm:px-8 sm:py-32">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.12] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
              Interrupted doesn&apos;t have to mean lost.
            </h2>
            <p className="mt-4 max-w-[40ch] text-[15px] leading-[1.6] text-[var(--text-secondary)]">
              Inspect running and uncertain steps read-only before retrying, without modifying the
              ledger or automatically resolving uncertainty. BrapAI does not guarantee exactly-once
              external execution.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    Local recovery simulation · v0.2.2
                  </div>
                  <div className="mt-1 text-base font-medium text-[var(--text-primary)]">
                    {phase === 'interrupted' && 'Paused after step 23'}
                    {phase === 'resuming' && 'Resuming remaining steps'}
                    {phase === 'completed' && '40 of 40 steps completed'}
                  </div>
                </div>

                <span className="font-mono text-2xl font-medium tracking-[-0.03em] text-[var(--text-primary)] tabular-nums">
                  {step}/40
                </span>
              </div>

              {/* Minimal animated progress bar */}
              <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <motion.div
                  className="h-full rounded-full bg-[var(--accent-solid)]"
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>

              {/* Status summary rows */}
              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[var(--border-hairline)] pt-5 text-xs sm:grid-cols-4">
                <div>
                  <div className="text-[var(--text-secondary)]">Completed</div>
                  <div className="mt-1 font-mono text-sm text-[var(--text-primary)] tabular-nums">
                    {step}
                  </div>
                </div>
                <div>
                  <div className="text-[var(--text-secondary)]">Remaining</div>
                  <div className="mt-1 font-mono text-sm text-[var(--text-primary)] tabular-nums">
                    {40 - step}
                  </div>
                </div>
                <div>
                  <div className="text-[var(--text-secondary)]">Uncertain</div>
                  <div className="mt-1 font-mono text-sm text-[var(--text-primary)] tabular-nums">
                    {phase === 'completed' ? 0 : 1}
                  </div>
                </div>
                <div>
                  <div className="text-[var(--text-secondary)]">Audit chain</div>
                  <div className="mt-1 font-mono text-sm text-[var(--text-primary)]">
                    Verified
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                {phase === 'resuming' ? (
                  <button
                    type="button"
                    onClick={handleStop}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    <Pause className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Stop</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleResume}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent-solid)] px-4 text-xs font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85 cursor-pointer"
                  >
                    {phase === 'completed' ? (
                      <>
                        <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Run again</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Resume run</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Reset</span>
                </button>
              </div>

              <div className="mt-6 flex flex-col gap-2 border-t border-[var(--border-hairline)] pt-4 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
                <code className="font-mono text-[11px] text-[var(--text-primary)]">
                  brapai --db agent.db recovery --json
                </code>
                <Link
                  to="/docs?page=recovery"
                  className="group inline-flex items-center gap-1 font-medium text-[var(--text-primary)] transition-opacity hover:opacity-75 whitespace-nowrap shrink-0"
                >
                  <span>Recovery Inspector</span>
                  <ArrowRight
                    className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5"
                    strokeWidth={1.6}
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
