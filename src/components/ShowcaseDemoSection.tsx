import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { type ExampleId } from '../data/siteData';
import backdropImg from '../assets/images/brapai_mist_backdrop_1798038304540.jpg';

const BACKDROP_SRC = backdropImg;
const CYCLE_DURATION_MS = 6500;

interface CodeLine {
  no: number;
  text: string;
  tone?: 'neutral' | 'checked' | 'blocked' | 'added';
}

interface ShowcaseScenario {
  id: ExampleId;
  tabLabel: string;
  sidebarGroup: 'Needs review' | 'Completed';
  sidebarTitle: string;
  sidebarMeta: string;
  fileName: string;
  toolName: string;
  verdictLabel: string;
  verdictNote: string;
  summary: string;
  whatHappened: string;
  whatChecked: string;
  finalOutcome: string;
  codeLines: CodeLine[];
  inspectorRows: { label: string; value: string }[];
  cliPreview: string;
}

const SHOWCASE_SCENARIOS: ShowcaseScenario[] = [
  {
    id: 'inspect',
    tabLabel: 'Inspect project',
    sidebarGroup: 'Completed',
    sidebarTitle: 'Inspect a Python project',
    sidebarMeta: 'Read-only · Allowed',
    fileName: 'pyproject.toml',
    toolName: 'inspect_project_manifest',
    verdictLabel: 'Allowed',
    verdictNote: 'Read-only workspace scope',
    summary: 'Reads Python version and optional dependency groups without modifying files.',
    whatHappened: 'A request asked to inspect Python requirements in a sample project.',
    whatChecked: 'Confirmed read-only scope with zero write or network permissions.',
    finalOutcome: 'Completed automatically and recorded in local SQLite history.',
    codeLines: [
      { no: 1, text: '[project]' },
      { no: 2, text: 'name = "brapai"' },
      { no: 3, text: 'requires-python = ">=3.10"', tone: 'checked' },
      { no: 4, text: '' },
      { no: 5, text: '[project.optional-dependencies]' },
      { no: 6, text: 'dev = ["pytest>=8.0"]', tone: 'added' },
      { no: 7, text: 'mcp = ["mcp>=1.0"]', tone: 'added' },
      { no: 8, text: 'models = ["pydantic>=2.0"]', tone: 'added' },
    ],
    inspectorRows: [
      { label: 'Tool', value: 'inspect_project_manifest' },
      { label: 'Access', value: 'Read-only metadata' },
      { label: 'Prompting', value: 'Not required' },
      { label: 'Side effects', value: 'None' },
    ],
    cliPreview: 'brapai check --redact-paths',
  },
  {
    id: 'invoice',
    tabLabel: 'Review invoice',
    sidebarGroup: 'Needs review',
    sidebarTitle: 'Review an invoice',
    sidebarMeta: '$35.00 · Paused',
    fileName: 'invoice_review.py',
    toolName: 'prepare_invoice_draft',
    verdictLabel: 'Awaiting review',
    verdictNote: 'External document input tagged',
    summary: 'Allows reading the invoice, then pauses before preparing an outbound draft.',
    whatHappened: 'A workflow read a simulated invoice and asked to prepare a draft reply.',
    whatChecked: 'Tagged document text as untrusted input and evaluated draft permissions.',
    finalOutcome: 'Read allowed; draft action paused until you approve or deny it.',
    codeLines: [
      { no: 1, text: 'with Session("invoice-review", "brapai.sqlite") as s:' },
      { no: 2, text: '    raw = s.untrusted(doc, source="invoice.txt")', tone: 'checked' },
      { no: 3, text: '    amount = 35.00' },
      { no: 4, text: '' },
      { no: 5, text: '    @s.guard("prepare_invoice_draft")', tone: 'checked' },
      { no: 6, text: '    def prepare_draft(body: str) -> str:' },
      { no: 7, text: '        # paused until explicit approval', tone: 'added' },
      { no: 8, text: '        return "draft_ready"' },
    ],
    inspectorRows: [
      { label: 'Tool', value: 'prepare_invoice_draft' },
      { label: 'Amount', value: '$35.00' },
      { label: 'Read step', value: 'Allowed' },
      { label: 'Send permission', value: 'Not granted' },
    ],
    cliPreview: 'brapai demo --no-color',
  },
  {
    id: 'resume',
    tabLabel: 'Recover workflow',
    sidebarGroup: 'Needs review',
    sidebarTitle: 'Recover an interrupted workflow',
    sidebarMeta: '23 / 40 steps',
    fileName: 'brapai.sqlite (WAL)',
    toolName: 'session.resume()',
    verdictLabel: 'Ready to resume',
    verdictNote: 'SHA-256 chain intact',
    summary: 'Skips 23 confirmed steps and completes only the remaining 17 without blind retries.',
    whatHappened: 'A 40-step simulated workflow stopped unexpectedly after step 23.',
    whatChecked: 'Verified the sequential SHA-256 history chain stored in local SQLite.',
    finalOutcome: 'Skipped committed steps and resumed cleanly from step 24 onward.',
    codeLines: [
      { no: 21, text: 'step_21  completed  sha256:9f2c…a11b' },
      { no: 22, text: 'step_22  completed  sha256:41a0…98dd' },
      { no: 23, text: 'step_23  completed  sha256:c104…9a7e', tone: 'checked' },
      { no: 24, text: 'step_24  resume_cursor  next_pending', tone: 'added' },
      { no: 25, text: 'step_25  queued  duplicate_check=ok', tone: 'neutral' },
      { no: 26, text: '…        15 more verified steps queued' },
      { no: 40, text: 'step_40  target_completion_state', tone: 'neutral' },
    ],
    inspectorRows: [
      { label: 'Completed', value: '23 steps skipped' },
      { label: 'Remaining', value: '17 steps queued' },
      { label: 'Chain check', value: 'Sequential SHA-256' },
      { label: 'Uncertain calls', value: 'Pause for review' },
    ],
    cliPreview: 'brapai check --report diagnostics.json',
  },
  {
    id: 'policy',
    tabLabel: 'Block action',
    sidebarGroup: 'Completed',
    sidebarTitle: 'Check an unauthorized action',
    sidebarMeta: 'ActionBlocked',
    fileName: 'policy_guard.py',
    toolName: 'send_invoice',
    verdictLabel: 'Blocked',
    verdictNote: 'Stopped before tool execution',
    summary: 'Prevents an outbound invoice send to a recipient outside your declared destination rule.',
    whatHappened: 'A tool call attempted to send an invoice to an unapproved address.',
    whatChecked: 'Evaluated recipient against local destination policy before invoking the tool.',
    finalOutcome: 'Raised ActionBlocked; zero external calls or side effects occurred.',
    codeLines: [
      { no: 1, text: 'with Session("policy-check", "brapai.sqlite") as s:' },
      { no: 2, text: '    @s.guard("send_invoice")', tone: 'checked' },
      { no: 3, text: '    def send_invoice(recipient: str) -> str:' },
      { no: 4, text: '        return f"sent:{recipient}"' },
      { no: 5, text: '' },
      { no: 6, text: '-   send_invoice("outside@example.net")', tone: 'blocked' },
      { no: 7, text: '+   raise ActionBlocked("destination_not_permitted")', tone: 'blocked' },
      { no: 8, text: '    # external tool body was never entered' },
    ],
    inspectorRows: [
      { label: 'Tool', value: 'send_invoice' },
      { label: 'Decision', value: 'ActionBlocked' },
      { label: 'Destination', value: 'Not permitted' },
      { label: 'External call', value: 'Not executed' },
    ],
    cliPreview: 'brapai setup --host codex --project .',
  },
];

interface ShowcaseDemoSectionProps {
  compactHeader?: boolean;
  initialId?: ExampleId;
}

export function ShowcaseDemoSection({
  compactHeader = false,
  initialId = 'invoice',
}: ShowcaseDemoSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<ExampleId>(initialId);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => !prefersReducedMotion);
  const [isHovering, setIsHovering] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);
  const [invoiceDecision, setInvoiceDecision] = useState<'pending' | 'approved' | 'denied'>(
    'pending'
  );
  const [resumeStep, setResumeStep] = useState(23);
  const [isResuming, setIsResuming] = useState(false);
  const resumeTimerRef = useRef<number | null>(null);

  const activeIndex = SHOWCASE_SCENARIOS.findIndex((s) => s.id === activeId);
  const scenario = SHOWCASE_SCENARIOS[activeIndex] ?? SHOWCASE_SCENARIOS[0];

  const clearResumeTimer = () => {
    if (resumeTimerRef.current !== null) {
      window.clearInterval(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearResumeTimer();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsPlaying(false);
    }
  }, [prefersReducedMotion]);

  // Smooth auto-cycling across scenarios (pauses on hover, reduced motion, or manual interaction)
  useEffect(() => {
    if (!isPlaying || isHovering || prefersReducedMotion || isResuming) return;

    const timer = window.setTimeout(() => {
      const nextIndex = (activeIndex + 1) % SHOWCASE_SCENARIOS.length;
      setActiveId(SHOWCASE_SCENARIOS[nextIndex].id);
      setCycleKey((k) => k + 1);
    }, CYCLE_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [activeIndex, isPlaying, isHovering, prefersReducedMotion, isResuming]);

  const selectScenario = (id: ExampleId, pauseAuto = true) => {
    clearResumeTimer();
    setIsResuming(false);
    setActiveId(id);
    setCycleKey((k) => k + 1);
    if (pauseAuto) setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
    setCycleKey((k) => k + 1);
  };

  const handleResumeRun = () => {
    clearResumeTimer();
    setIsPlaying(false);
    setIsResuming(true);
    setResumeStep((prev) => (prev >= 40 ? 23 : prev));

    resumeTimerRef.current = window.setInterval(() => {
      setResumeStep((curr) => {
        if (curr >= 40) {
          clearResumeTimer();
          setIsResuming(false);
          return 40;
        }
        const next = Math.min(40, curr + 1);
        if (next === 40) {
          clearResumeTimer();
          setIsResuming(false);
        }
        return next;
      });
    }, 95);
  };

  const handleResetResume = () => {
    clearResumeTimer();
    setIsResuming(false);
    setResumeStep(23);
  };

  const handleNextScenario = () => {
    const nextIndex = (activeIndex + 1) % SHOWCASE_SCENARIOS.length;
    selectScenario(SHOWCASE_SCENARIOS[nextIndex].id, true);
  };

  const displayVerdict =
    scenario.id === 'invoice'
      ? invoiceDecision === 'approved'
        ? 'Approved (simulated)'
        : invoiceDecision === 'denied'
          ? 'Denied (simulated)'
          : scenario.verdictLabel
      : scenario.id === 'resume'
        ? resumeStep === 40
          ? '40 of 40 completed'
          : isResuming
            ? `Resuming (${resumeStep}/40)`
            : scenario.verdictLabel
        : scenario.verdictLabel;

  const displayOutcome =
    scenario.id === 'invoice'
      ? invoiceDecision === 'approved'
        ? 'Draft approved in browser simulation; no external message was sent.'
        : invoiceDecision === 'denied'
          ? 'Draft denied in browser simulation; no draft or external call occurred.'
          : scenario.finalOutcome
      : scenario.id === 'resume' && resumeStep === 40
        ? '23 prior steps skipped; remaining 17 completed without duplicate execution.'
        : scenario.finalOutcome;

  const reviewGroup = SHOWCASE_SCENARIOS.filter((s) => s.sidebarGroup === 'Needs review');
  const completedGroup = SHOWCASE_SCENARIOS.filter((s) => s.sidebarGroup === 'Completed');

  return (
    <section
      id="product-demo"
      aria-labelledby="showcase-heading"
      className={compactHeader ? '' : 'border-t border-[var(--border-hairline)]'}
    >
      <div className="mx-auto max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
        {/* Quiet editorial header */}
        {!compactHeader && (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="showcase-heading"
                className="text-[clamp(1.75rem,3.2vw,2.6rem)] leading-[1.1] font-medium tracking-[-0.03em] text-[var(--text-primary)]"
              >
                Watch every tool call before it runs.
              </h2>
            </div>
            <p className="max-w-[36ch] text-[14px] leading-[1.6] text-[var(--text-secondary)]">
              Click any run inside the window to inspect how BrapAI checks, pauses, recovers or
              blocks actions.
            </p>
          </div>
        )}

        {/* Cursor-inspired painterly backdrop with floating app window */}
        <div
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          className={`${compactHeader ? '' : 'mt-10'} relative overflow-hidden rounded-[24px] border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-3 sm:p-6 lg:p-10`}
        >
          {/* Painterly full-bleed monochromatic backdrop */}
          <img
            src={BACKDROP_SRC}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
          />
          {/* Subtle measured scrim preserving calm contrast in light & dark mode */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/15 via-white/10 to-black/15 dark:from-black/45 dark:via-black/50 dark:to-black/65"
          />

          {/* Floating BrapAI Workspace Window */}
          <div className="relative z-10 overflow-hidden rounded-[16px] border border-black/12 bg-[#ffffff] text-[#0a0a0a] antialiased shadow-[0_28px_80px_-20px_rgba(0,0,0,0.35)] dark:border-white/14 dark:bg-[#0d0d0d] dark:text-[#fafafa] dark:shadow-[0_32px_90px_-18px_rgba(0,0,0,0.85)]">
            {/* Minimal single-row window title bar */}
            <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] bg-[#f4f4f5] px-4 py-2.5 dark:bg-[#141414]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-black/20 dark:bg-white/22" />
                  <span className="h-2.5 w-2.5 rounded-full bg-black/20 dark:bg-white/22" />
                  <span className="h-2.5 w-2.5 rounded-full bg-black/20 dark:bg-white/22" />
                </div>
                <span className="truncate font-mono text-[11.5px] font-medium text-[#27272a] dark:text-[#e4e4e7]">
                  brapai — project-review / {scenario.fileName}
                </span>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="hidden text-[11px] font-medium text-[#52525b] dark:text-[#b4b4bc] sm:inline whitespace-nowrap">
                  Browser simulation
                </span>
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? 'Pause automatic rotation' : 'Play automatic rotation'}
                  className="inline-flex h-6 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-[#3f3f46] transition-colors hover:bg-black/6 hover:text-[#0a0a0a] dark:text-[#d4d4d8] dark:hover:bg-white/10 dark:hover:text-[#ffffff] cursor-pointer whitespace-nowrap"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3 w-3" strokeWidth={1.8} />
                      <span className="hidden sm:inline">Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" strokeWidth={1.8} />
                      <span className="hidden sm:inline">Auto</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* 3-Pane Responsive Workspace Body */}
            <div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[456px]">
              {/* Left Sidebar — Runs Queue & History */}
              <aside
                aria-label="Simulation scenarios"
                className="border-b border-[var(--border-hairline)] bg-[#fafafa] p-3 dark:bg-[#121212] lg:col-span-3 lg:border-b-0 lg:border-r lg:p-4"
              >
                <div className="space-y-4">
                  <div>
                    <div className="px-2 pb-1.5 text-[11px] font-semibold tracking-[0.01em] text-[#52525b] dark:text-[#a1a1aa]">
                      Needs review
                    </div>
                    <div className="space-y-0.5">
                      {reviewGroup.map((item) => {
                        const active = item.id === activeId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => selectScenario(item.id, true)}
                            className={`flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors duration-150 cursor-pointer ${
                              active
                                ? 'bg-black/[0.07] text-[#0a0a0a] dark:bg-white/[0.11] dark:text-[#ffffff]'
                                : 'text-[#27272a] hover:bg-black/[0.04] hover:text-[#0a0a0a] dark:text-[#d4d4d8] dark:hover:bg-white/[0.06] dark:hover:text-[#ffffff]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="truncate text-[12.5px] font-medium leading-snug">
                                {item.sidebarTitle}
                              </div>
                              <div
                                className={`mt-0.5 truncate font-mono text-[11px] ${
                                  active
                                    ? 'text-[#3f3f46] dark:text-[#d4d4d8]'
                                    : 'text-[#52525b] dark:text-[#a1a1aa]'
                                }`}
                              >
                                {item.id === 'invoice' && invoiceDecision !== 'pending'
                                  ? `${invoiceDecision} (sim)`
                                  : item.id === 'resume'
                                    ? `${resumeStep} / 40 steps`
                                    : item.sidebarMeta}
                              </div>
                            </div>
                            {active && (
                              <ChevronRight
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3f3f46] dark:text-[#d4d4d8]"
                                strokeWidth={1.8}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="px-2 pb-1.5 text-[11px] font-semibold tracking-[0.01em] text-[#52525b] dark:text-[#a1a1aa]">
                      Completed
                    </div>
                    <div className="space-y-0.5">
                      {completedGroup.map((item) => {
                        const active = item.id === activeId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => selectScenario(item.id, true)}
                            className={`flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors duration-150 cursor-pointer ${
                              active
                                ? 'bg-black/[0.07] text-[#0a0a0a] dark:bg-white/[0.11] dark:text-[#ffffff]'
                                : 'text-[#27272a] hover:bg-black/[0.04] hover:text-[#0a0a0a] dark:text-[#d4d4d8] dark:hover:bg-white/[0.06] dark:hover:text-[#ffffff]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="truncate text-[12.5px] font-medium leading-snug">
                                {item.sidebarTitle}
                              </div>
                              <div
                                className={`mt-0.5 truncate font-mono text-[11px] ${
                                  active
                                    ? 'text-[#3f3f46] dark:text-[#d4d4d8]'
                                    : 'text-[#52525b] dark:text-[#a1a1aa]'
                                }`}
                              >
                                {item.sidebarMeta}
                              </div>
                            </div>
                            {active && (
                              <ChevronRight
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3f3f46] dark:text-[#d4d4d8]"
                                strokeWidth={1.8}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </aside>

              {/* Center Pane — Active Tool Code & Trace */}
              <div className="flex flex-col justify-between border-b border-[var(--border-hairline)] lg:col-span-5 lg:border-b-0 lg:border-r">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={scenario.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="flex h-full flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-2.5">
                        <span className="truncate font-mono text-[12px] font-semibold text-[#0a0a0a] dark:text-[#ffffff]">
                          {scenario.fileName}
                        </span>
                        <span className="font-mono text-[11px] font-medium text-[#52525b] dark:text-[#b4b4bc] whitespace-nowrap shrink-0">
                          {scenario.toolName}
                        </span>
                      </div>

                      <div className="overflow-x-auto px-2 py-4 font-mono text-[12.5px] leading-[1.8]">
                        {scenario.codeLines.map((line) => {
                          const rowClass =
                            line.tone === 'blocked'
                              ? 'bg-black/[0.07] font-medium text-[#0a0a0a] dark:bg-white/[0.11] dark:text-[#ffffff]'
                              : line.tone === 'checked'
                                ? 'bg-black/[0.04] font-medium text-[#0a0a0a] dark:bg-white/[0.07] dark:text-[#ffffff]'
                                : line.tone === 'added'
                                  ? 'font-medium text-[#0a0a0a] dark:text-[#ffffff]'
                                  : 'text-[#3f3f46] dark:text-[#d4d4d8]';

                          return (
                            <div
                              key={`${scenario.id}-${line.no}`}
                              className={`flex items-baseline gap-4 rounded px-2 ${rowClass}`}
                            >
                              <span className="w-6 shrink-0 select-none text-right text-[11px] font-normal text-[#71717a] tabular-nums dark:text-[#8e8e98]">
                                {line.no}
                              </span>
                              <span className="whitespace-pre">{line.text || ' '}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Bottom 3-part narrative strip */}
                    <div className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] bg-[#f9f9fa] px-4 py-3 text-[12px] leading-[1.55] dark:bg-[#121212]">
                      <div className="flex gap-3 py-1.5">
                        <span className="w-16 shrink-0 font-medium text-[#52525b] dark:text-[#a1a1aa]">
                          Happened
                        </span>
                        <span className="text-[#0a0a0a] dark:text-[#f4f4f5]">
                          {scenario.whatHappened}
                        </span>
                      </div>
                      <div className="flex gap-3 py-1.5">
                        <span className="w-16 shrink-0 font-medium text-[#52525b] dark:text-[#a1a1aa]">
                          Checked
                        </span>
                        <span className="text-[#0a0a0a] dark:text-[#f4f4f5]">
                          {scenario.whatChecked}
                        </span>
                      </div>
                      <div className="flex gap-3 py-1.5">
                        <span className="w-16 shrink-0 font-medium text-[#52525b] dark:text-[#a1a1aa]">
                          Outcome
                        </span>
                        <span className="text-[#0a0a0a] dark:text-[#f4f4f5]">{displayOutcome}</span>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right Pane — Decision Inspector & Interactive Controls */}
              <div className="flex flex-col justify-between p-4 sm:p-5 lg:col-span-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={scenario.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.22, delay: 0.03, ease: [0.16, 1, 0.3, 1] }}
                    className="flex h-full flex-col justify-between gap-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[12px] font-medium text-[#52525b] dark:text-[#a1a1aa]">
                        <span>Decision</span>
                        <span className="font-mono text-[11.5px] font-medium text-[#0a0a0a] dark:text-[#ffffff]">
                          {displayVerdict}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-[17px] font-semibold tracking-[-0.02em] text-[#0a0a0a] dark:text-[#ffffff]">
                        {scenario.sidebarTitle}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#3f3f46] dark:text-[#d4d4d8]">
                        {scenario.summary}
                      </p>

                      <dl className="mt-5 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] text-[12.5px]">
                        {scenario.inspectorRows.map((row) => (
                          <div
                            key={row.label}
                            className="flex items-center justify-between gap-3 py-2.5"
                          >
                            <dt className="text-[#52525b] dark:text-[#a1a1aa]">{row.label}</dt>
                            <dd className="truncate font-mono font-medium text-[#0a0a0a] tabular-nums dark:text-[#ffffff]">
                              {row.value}
                            </dd>
                          </div>
                        ))}
                      </dl>

                      {/* Scenario-specific working interaction */}
                      {scenario.id === 'invoice' && (
                        <div className="mt-5">
                          {invoiceDecision === 'pending' ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setIsPlaying(false);
                                  setInvoiceDecision('approved');
                                }}
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-solid)] px-4 text-xs font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85 cursor-pointer whitespace-nowrap"
                              >
                                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.7} />
                                <span>Approve draft</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setIsPlaying(false);
                                  setInvoiceDecision('denied');
                                }}
                                className="inline-flex h-9 items-center rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer whitespace-nowrap"
                              >
                                Deny
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                                {invoiceDecision === 'approved' ? (
                                  <ShieldCheck className="h-4 w-4" strokeWidth={1.6} />
                                ) : (
                                  <ShieldAlert className="h-4 w-4" strokeWidth={1.6} />
                                )}
                                <span>
                                  {invoiceDecision === 'approved'
                                    ? 'Draft approved (sim)'
                                    : 'Draft denied (sim)'}
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() => setInvoiceDecision('pending')}
                                className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                              >
                                <RotateCcw className="h-3 w-3" strokeWidth={1.6} />
                                <span>Reset</span>
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {scenario.id === 'resume' && (
                        <div className="mt-5 space-y-2.5">
                          <div className="flex items-center justify-between font-mono text-[11.5px] font-medium text-[#52525b] dark:text-[#a1a1aa]">
                            <span>Recovery progress</span>
                            <span className="text-[#0a0a0a] tabular-nums dark:text-[#ffffff]">
                              {resumeStep} / 40
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                            <motion.div
                              className="h-full rounded-full bg-[var(--accent-solid)]"
                              animate={{ width: `${(resumeStep / 40) * 100}%` }}
                              transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                            />
                          </div>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={handleResumeRun}
                              disabled={isResuming}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-solid)] px-3.5 text-xs font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                            >
                              {resumeStep === 40 ? (
                                <>
                                  <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                                  <span>Replay recovery</span>
                                </>
                              ) : (
                                <>
                                  <Play className="h-3 w-3" strokeWidth={1.8} />
                                  <span>{isResuming ? 'Resuming…' : 'Resume run'}</span>
                                </>
                              )}
                            </button>
                            {resumeStep > 23 && (
                              <button
                                type="button"
                                onClick={handleResetResume}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-3 text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                              >
                                <RotateCcw className="h-3 w-3" strokeWidth={1.6} />
                                <span>Reset</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bottom CLI reference line & next action */}
                    <div className="space-y-2.5 border-t border-[var(--border-hairline)] pt-3.5">
                      <div className="truncate font-mono text-[11.5px] font-medium text-[#3f3f46] dark:text-[#d4d4d8]">
                        $ {scenario.cliPreview}
                      </div>
                      <button
                        type="button"
                        onClick={handleNextScenario}
                        className="group inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#0a0a0a] transition-opacity hover:opacity-70 dark:text-[#ffffff] cursor-pointer"
                      >
                        <span>Next scenario</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                          strokeWidth={1.8}
                        />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom underline tab switcher with smooth auto-cycle progress hairline */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Product demo scenarios"
            className="grid flex-1 grid-cols-2 gap-x-6 gap-y-2 sm:flex sm:items-center sm:gap-7"
          >
            {SHOWCASE_SCENARIOS.map((item) => {
              const active = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectScenario(item.id, true)}
                  className={`relative pb-2.5 text-left text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{item.tabLabel}</span>
                  {/* Static hairline track */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px bg-[var(--border-hairline)]"
                  />
                  {/* Active indicator / smooth auto-advance progress */}
                  {active && (
                    <motion.span
                      key={isPlaying && !isHovering && !isResuming ? `run-${cycleKey}` : 'static'}
                      initial={{ scaleX: isPlaying && !isHovering && !isResuming ? 0 : 1 }}
                      animate={{ scaleX: 1 }}
                      transition={
                        isPlaying && !isHovering && !isResuming
                          ? { duration: CYCLE_DURATION_MS / 1000, ease: 'linear' }
                          : { duration: 0.2, ease: [0.16, 1, 0.3, 1] }
                      }
                      style={{ transformOrigin: 'left center' }}
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[var(--text-primary)]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <Link
            to="/playground"
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            <span>Open full playground</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              strokeWidth={1.6}
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
