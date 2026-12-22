import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  EXAMPLE_ORDER,
  SIMULATION_EXAMPLES,
  matchPromptToExample,
  type ExampleId,
} from '../data/siteData';

interface MessageEntry {
  id: string;
  userPrompt: string;
  exampleId: ExampleId | null;
  phase: 'streaming' | 'done';
  streamStep: number;
  approvalState: 'pending' | 'approved' | 'denied';
  decisionExpanded: boolean;
  resumeCount: number;
  resumeDone: boolean;
}

interface InteractivePromptPlaygroundProps {
  mode?: 'hero' | 'full';
  initialExample?: ExampleId | null;
}

export function InteractivePromptPlayground({
  mode = 'hero',
  initialExample = null,
}: InteractivePromptPlaygroundProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<MessageEntry[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reviewOpenId, setReviewOpenId] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  useEffect(() => {
    if (initialExample && messages.length === 0) {
      triggerExample(initialExample, SIMULATION_EXAMPLES[initialExample].prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialExample]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setReviewOpenId(null);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (messages.length > 0 && mode === 'full') {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages.length, mode]);

  const animateMessage = (msgId: string, exampleId: ExampleId | null) => {
    if (!exampleId) {
      const t = window.setTimeout(() => {
        setMessages((prev) =>
          prev.map((m) => (m.id === msgId ? { ...m, phase: 'done', streamStep: 4 } : m))
        );
      }, 320);
      timersRef.current.push(t);
      return;
    }

    const totalSteps = SIMULATION_EXAMPLES[exampleId].activitySteps.length;
    for (let i = 1; i <= totalSteps; i++) {
      const t = window.setTimeout(() => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId
              ? { ...m, streamStep: i, phase: i === totalSteps ? 'done' : 'streaming' }
              : m
          )
        );
      }, i * 240);
      timersRef.current.push(t);
    }

    if (exampleId === 'resume') {
      const startDelay = totalSteps * 240 + 180;
      const stepsToAnimate = [26, 30, 34, 38, 40];
      stepsToAnimate.forEach((count, idx) => {
        const t = window.setTimeout(() => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === msgId
                ? {
                    ...m,
                    resumeCount: count,
                    resumeDone: count === 40,
                  }
                : m
            )
          );
        }, startDelay + idx * 240);
        timersRef.current.push(t);
      });
    }
  };

  const triggerExample = (exampleId: ExampleId | null, promptText: string) => {
    setMenuOpen(false);
    setInput('');
    const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newEntry: MessageEntry = {
      id,
      userPrompt: promptText,
      exampleId,
      phase: 'streaming',
      streamStep: 0,
      approvalState: 'pending',
      decisionExpanded: false,
      resumeCount: 23,
      resumeDone: false,
    };

    setMessages((prev) => [...prev, newEntry]);
    animateMessage(id, exampleId);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    const matched = matchPromptToExample(trimmed);
    triggerExample(matched, trimmed);
  };

  const handleReplay = (msg: MessageEntry) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msg.id
          ? {
              ...m,
              phase: 'streaming',
              streamStep: 0,
              approvalState: 'pending',
              resumeCount: 23,
              resumeDone: false,
            }
          : m
      )
    );
    animateMessage(msg.id, msg.exampleId);
  };

  const handleReset = () => {
    clearAllTimers();
    setMessages([]);
    setInput('');
    setReviewOpenId(null);
    inputRef.current?.focus();
  };

  const toggleDecision = (id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, decisionExpanded: !m.decisionExpanded } : m))
    );
  };

  const handleApproval = (id: string, decision: 'approved' | 'denied') => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, approvalState: decision } : m))
    );
    setReviewOpenId(null);
  };

  const activeReviewMsg = messages.find((m) => m.id === reviewOpenId) || null;
  const hasConversation = messages.length > 0;

  return (
    <div className={`mx-auto w-full ${mode === 'hero' ? 'max-w-[760px]' : 'max-w-[740px]'}`}>
      {/* Conversation Thread */}
      <AnimatePresence initial={false}>
        {hasConversation && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mb-5 space-y-5 text-left"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2.5 text-xs text-[var(--text-secondary)]">
              <span>Browser simulation · Deterministic fixtures ({messages.length})</span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-interactive)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-6">
              {messages.map((msg) => {
                const example = msg.exampleId ? SIMULATION_EXAMPLES[msg.exampleId] : null;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-3"
                  >
                    {/* User message bubble */}
                    <div className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl bg-[var(--bg-interactive)] px-4 py-2.5 text-sm text-[var(--text-primary)]">
                        {msg.userPrompt}
                      </div>
                    </div>

                    {/* Assistant simulation output */}
                    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-5 text-sm">
                      {!example ? (
                        <div className="space-y-3">
                          <div className="text-xs font-medium text-[var(--text-secondary)]">
                            Simulation scope
                          </div>
                          <p className="text-[14px] leading-[1.6] text-[var(--text-primary)]">
                            This local playground uses deterministic examples and does not connect to
                            a language model or access your files. Try one of the supported scenarios
                            below to see how BrapAI checks actions.
                          </p>
                          <div className="flex flex-wrap gap-2 pt-1">
                            {EXAMPLE_ORDER.map((id) => (
                              <button
                                key={id}
                                type="button"
                                onClick={() => triggerExample(id, SIMULATION_EXAMPLES[id].prompt)}
                                className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                              >
                                {SIMULATION_EXAMPLES[id].chipLabel}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {/* Header row */}
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="text-xs text-[var(--text-secondary)]">
                                {example.statusLabel}
                              </div>
                              <h3 className="mt-0.5 text-[15px] font-medium tracking-[-0.01em] text-[var(--text-primary)]">
                                {example.heading}
                              </h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleReplay(msg)}
                              aria-label="Replay simulation"
                              className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-interactive)] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
                              <span>Replay</span>
                            </button>
                          </div>

                          {/* Streaming execution steps */}
                          {msg.phase === 'streaming' && (
                            <div className="space-y-1.5 rounded-xl bg-[var(--bg-primary)] p-3 font-mono text-xs text-[var(--text-secondary)]">
                              {example.activitySteps.slice(0, msg.streamStep).map((step) => (
                                <div key={step} className="flex items-center gap-2">
                                  <Check className="h-3 w-3 shrink-0 text-[var(--text-primary)]" strokeWidth={1.75} />
                                  <span>{step}</span>
                                </div>
                              ))}
                              <div className="flex items-center gap-2 text-[var(--text-primary)]">
                                <motion.span
                                  animate={{ opacity: [0.35, 1, 0.35] }}
                                  transition={{ duration: 1.1, repeat: Infinity }}
                                  className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--text-primary)]"
                                />
                                <span>Evaluating local rule...</span>
                              </div>
                            </div>
                          )}

                          {/* Optional description (prevented example) */}
                          {msg.phase === 'done' && example.description && (
                            <p className="max-w-[52ch] text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                              {example.description}
                            </p>
                          )}

                          {/* 3-stage visual flow: What happened -> What BrapAI checked -> Final outcome */}
                          {msg.phase === 'done' && (
                            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--border-hairline)] sm:grid-cols-3">
                              <div className="bg-[var(--bg-primary)] p-3.5">
                                <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                                  01 · What happened
                                </div>
                                <p className="mt-1.5 text-[12px] leading-[1.55] text-[var(--text-primary)]">
                                  {example.whatHappened}
                                </p>
                              </div>
                              <div className="bg-[var(--bg-primary)] p-3.5">
                                <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                                  02 · What BrapAI checked
                                </div>
                                <p className="mt-1.5 text-[12px] leading-[1.55] text-[var(--text-primary)]">
                                  {example.whatChecked}
                                </p>
                              </div>
                              <div className="bg-[var(--bg-primary)] p-3.5">
                                <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                                  03 · Final outcome
                                </div>
                                <p className="mt-1.5 text-[12px] leading-[1.55] text-[var(--text-primary)]">
                                  {example.id === 'invoice' && msg.approvalState === 'approved'
                                    ? 'Draft approved inside this browser simulation; recorded locally without sending.'
                                    : example.id === 'invoice' && msg.approvalState === 'denied'
                                      ? 'Draft denied inside this browser simulation; no draft or external call occurred.'
                                      : example.finalOutcome}
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Key-value result table */}
                          {msg.phase === 'done' && (
                            <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                              {example.rows.map((row) => (
                                <div
                                  key={row.label}
                                  className="flex items-center justify-between gap-4 py-2.5 text-[13px]"
                                >
                                  <span className="text-[var(--text-secondary)]">{row.label}</span>
                                  <span className="font-mono text-[var(--text-primary)] tabular-nums">
                                    {row.value}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Resume progress animation */}
                          {msg.phase === 'done' && example.id === 'resume' && (
                            <div className="space-y-2.5 pt-1">
                              <div className="flex items-center justify-between font-mono text-xs text-[var(--text-secondary)]">
                                <span>
                                  {msg.resumeDone ? 'Recovery finished' : 'Resuming execution...'}
                                </span>
                                <span className="text-[var(--text-primary)] tabular-nums">
                                  {msg.resumeCount} / 40 steps
                                </span>
                              </div>
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                                <motion.div
                                  className="h-full rounded-full bg-[var(--accent-solid)]"
                                  initial={{ width: '57.5%' }}
                                  animate={{ width: `${(msg.resumeCount / 40) * 100}%` }}
                                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                />
                              </div>
                              {msg.resumeDone && (
                                <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--text-primary)]">
                                  <Check className="h-4 w-4" strokeWidth={1.75} />
                                  <span>40 of 40 steps completed</span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Completed outcome */}
                          {msg.phase === 'done' && example.outcomeType === 'completed' && example.outcomeText && (
                            <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--text-primary)]">
                              <Check className="h-4 w-4" strokeWidth={1.75} />
                              <span>{example.outcomeText}</span>
                            </div>
                          )}

                          {/* Approval outcome */}
                          {msg.phase === 'done' && example.outcomeType === 'approval' && (
                            <div className="flex flex-wrap items-center gap-3 pt-1">
                              {msg.approvalState === 'pending' ? (
                                <button
                                  type="button"
                                  onClick={() => setReviewOpenId(msg.id)}
                                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--accent-solid)] px-4 text-xs font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85 cursor-pointer"
                                >
                                  <span>{example.approvalActionLabel}</span>
                                </button>
                              ) : (
                                <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--text-primary)]">
                                  {msg.approvalState === 'approved' ? (
                                    <>
                                      <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
                                      <span>Draft approved (simulated) · recorded locally</span>
                                    </>
                                  ) : (
                                    <>
                                      <ShieldAlert className="h-4 w-4" strokeWidth={1.5} />
                                      <span>Draft denied · no action performed</span>
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          )}

                          {/* Expandable decision details toggle */}
                          {msg.phase === 'done' && (
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() => toggleDecision(msg.id)}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
                              >
                                <span>
                                  {msg.decisionExpanded ? 'Hide decision' : 'View decision'}
                                </span>
                                {msg.decisionExpanded ? (
                                  <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.5} />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                                )}
                              </button>

                              <AnimatePresence initial={false}>
                                {msg.decisionExpanded && (
                                  <motion.div
                                    initial={{ opacity: 0, y: -4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -4 }}
                                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                                    className="mt-3 divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4"
                                  >
                                    {example.decisionDetails.map((d) => (
                                      <div
                                        key={d.label}
                                        className="flex flex-col gap-0.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                                      >
                                        <span className="text-[var(--text-secondary)]">{d.label}</span>
                                        <span className="font-mono text-[var(--text-primary)]">
                                          {d.value}
                                        </span>
                                      </div>
                                    ))}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          )}

                          {/* Suggested follow-ups (on last message) */}
                          {msg.phase === 'done' &&
                            messages[messages.length - 1]?.id === msg.id && (
                              <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-3.5">
                                <span className="text-xs text-[var(--text-secondary)] mr-1">
                                  Try next:
                                </span>
                                {example.followUps.map((fid) => (
                                  <button
                                    key={fid}
                                    type="button"
                                    onClick={() =>
                                      triggerExample(fid, SIMULATION_EXAMPLES[fid].prompt)
                                    }
                                    className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                                  >
                                    {SIMULATION_EXAMPLES[fid].chipLabel}
                                  </button>
                                ))}
                              </div>
                            )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
              <div ref={threadEndRef} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Signature Interactive Prompt Box */}
      <form
        onSubmit={handleSubmit}
        className="composer-surface relative rounded-[24px] p-3 sm:p-4 text-left"
      >
        <textarea
          ref={inputRef}
          rows={hasConversation ? 1 : 2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder="What would you like to try?"
          aria-label="Try a BrapAI local simulation prompt"
          className="w-full resize-none bg-transparent px-2 pt-1 pb-2 text-[15px] leading-[1.55] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
        />

        <div className="mt-1 flex items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2.5">
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Choose a simulated task"
                aria-expanded={menuOpen}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
              >
                <Plus
                  className={`h-4 w-4 transition-transform duration-150 ${menuOpen ? 'rotate-45' : ''}`}
                  strokeWidth={1.5}
                />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute bottom-11 left-0 z-30 w-64 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1.5 shadow-lg"
                  >
                    <div className="px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                      Deterministic examples
                    </div>
                    {EXAMPLE_ORDER.map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => triggerExample(id, SIMULATION_EXAMPLES[id].prompt)}
                        className="flex w-full flex-col rounded-xl px-3 py-2 text-left transition-colors hover:bg-[var(--bg-interactive)] cursor-pointer"
                      >
                        <span className="text-[13px] font-medium text-[var(--text-primary)]">
                          {SIMULATION_EXAMPLES[id].chipLabel}
                        </span>
                        <span className="truncate text-[11px] text-[var(--text-secondary)]">
                          {SIMULATION_EXAMPLES[id].prompt}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <span className="text-xs text-[var(--text-secondary)]">Browser simulation</span>
          </div>

          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Run simulated prompt"
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-all duration-150 ${
              input.trim()
                ? 'bg-[var(--accent-solid)] text-[var(--accent-contrast)] hover:opacity-85 cursor-pointer'
                : 'bg-[var(--border-hairline)] text-[var(--text-secondary)] cursor-not-allowed'
            }`}
          >
            <ArrowUp className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </form>

      {/* Initial 4 Prompt Buttons */}
      {!hasConversation && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {EXAMPLE_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => triggerExample(id, SIMULATION_EXAMPLES[id].prompt)}
              className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 py-2 text-[13px] font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {SIMULATION_EXAMPLES[id].chipLabel}
            </button>
          ))}
        </div>
      )}

      {/* Approval Simulation Modal */}
      <AnimatePresence>
        {activeReviewMsg && activeReviewMsg.exampleId === 'invoice' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
            onClick={() => setReviewOpenId(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="review-action-title"
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-6 text-left shadow-xl"
            >
              <div className="text-xs text-[var(--text-secondary)]">Approval simulation</div>
              <h3
                id="review-action-title"
                className="mt-1 text-lg font-medium tracking-[-0.02em] text-[var(--text-primary)]"
              >
                Review draft action
              </h3>
              <p className="mt-2 text-sm leading-[1.6] text-[var(--text-secondary)]">
                {SIMULATION_EXAMPLES.invoice.approvalSummary}
              </p>

              <div className="mt-5 divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 text-xs">
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[var(--text-secondary)]">Action</span>
                  <span className="font-mono text-[var(--text-primary)]">prepare_invoice_draft</span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[var(--text-secondary)]">Amount</span>
                  <span className="font-mono text-[var(--text-primary)] tabular-nums">$35.00</span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[var(--text-secondary)]">Send permission</span>
                  <span className="font-mono text-[var(--text-primary)]">Not granted</span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => handleApproval(activeReviewMsg.id, 'denied')}
                  className="inline-flex h-9 items-center rounded-full border border-[var(--border-hairline)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                >
                  Deny
                </button>
                <button
                  type="button"
                  onClick={() => handleApproval(activeReviewMsg.id, 'approved')}
                  className="inline-flex h-9 items-center rounded-full bg-[var(--accent-solid)] px-4 text-xs font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85 cursor-pointer"
                >
                  Approve draft
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
