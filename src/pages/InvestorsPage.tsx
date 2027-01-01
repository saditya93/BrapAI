import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const DEMO_VIDEO_SRC = '/assets/aistudio/BrapAI-Meet_773bef6d.mp4';

interface MockStep {
  num: string;
  label: string;
  detail: string;
}

const MOCK_WORKFLOW_STEPS: MockStep[] = [
  {
    num: '01',
    label: 'Request to create ticket',
    detail: 'The worker submits a ticket creation call for an external helpdesk receiver.',
  },
  {
    num: '02',
    label: 'Receiver records one effect',
    detail: 'The remote system writes the ticket and commits its side effect.',
  },
  {
    num: '03',
    label: 'Reply lost · outcome uncertain',
    detail: 'Connection drops before the response returns; the local worker has no confirmation.',
  },
  {
    num: '04',
    label: 'Worker restarts',
    detail: 'A new process reads durable local history to see what was already attempted.',
  },
  {
    num: '05',
    label: 'Review required before replay',
    detail: 'Without receiver confirmation or an idempotency key, replay pauses for review.',
  },
];

const PRINCIPLES = [
  {
    num: '01 / Record',
    title: 'Durable history',
    body: 'Local records preserve what the configured workflow attempted.',
  },
  {
    num: '02 / Review',
    title: 'Explicit uncertainty',
    body: 'Uncertain external effects need evidence before retry decisions.',
  },
  {
    num: '03 / Control',
    title: 'Configured scope',
    body: 'Policy-controlled calls through the gateway; not every host action is covered.',
  },
];

const EVIDENCE_METRICS = [
  { value: '0.2.2', label: 'Released package' },
  { value: '243', label: 'Local tests passed¹' },
  { value: '23', label: 'CI jobs passed¹' },
  { value: '4', label: 'GitHub stars²' },
];

const GTM_ITEMS = [
  {
    title: 'Initial customer hypothesis',
    body: 'Small infrastructure teams and AI application developers running Python workflows that create tickets, update records or interact with external tools. Their immediate need: trustworthy retry and recovery behavior.',
  },
  {
    title: 'Distribution',
    body: 'Runnable open-source examples, searchable technical documentation, package discovery and direct feedback from builders. Each verified trial informs the next product improvement.',
  },
  {
    title: 'Business model hypothesis',
    body: 'Keep the core runtime open source. Explore paid support, team deployment and operational controls only once design partners validate demand. Pricing and revenue remain unvalidated.',
  },
  {
    title: 'Alternatives',
    body: "Application-specific retry logic, workflow engines and provider idempotency controls. BrapAI's proposed differentiation is a reusable local execution and uncertainty-review layer; competitive superiority is not yet established.",
  },
];

interface AllocationItem {
  id: string;
  title: string;
  scope: string;
  amount: string;
  pct: number;
  shade: string;
}

const CAPITAL_ALLOCATION: AllocationItem[] = [
  {
    id: 'engineering',
    title: 'Engineering & reliability',
    scope: 'Runtime, regression tests, portability',
    amount: '$20,000',
    pct: 40,
    shade: 'bg-[var(--text-primary)]',
  },
  {
    id: 'onboarding',
    title: 'Developer onboarding',
    scope: 'Design partners, support and feedback',
    amount: '$10,000',
    pct: 20,
    shade: 'bg-[var(--text-primary)]/72',
  },
  {
    id: 'compute',
    title: 'Compute & evaluation',
    scope: 'Data quality, benchmark reproducibility',
    amount: '$8,000',
    pct: 16,
    shade: 'bg-[var(--text-primary)]/50',
  },
  {
    id: 'docs',
    title: 'Documentation & discovery',
    scope: 'Technical SEO and developer education',
    amount: '$7,000',
    pct: 14,
    shade: 'bg-[var(--text-primary)]/34',
  },
  {
    id: 'ops',
    title: 'Operations & contingency',
    scope: 'Legal setup and essential operating costs',
    amount: '$5,000',
    pct: 10,
    shade: 'bg-[var(--text-primary)]/20',
  },
];

const MILESTONES = [
  {
    tag: 'Milestone A · Target',
    title: 'Verified release',
    body: 'Reproducible install checks, clear limits and independent failure-case evidence.',
  },
  {
    tag: 'Milestone B · Target',
    title: '100 developer trials',
    body: 'Confirm actual completed trials, not downloads, impressions or synthetic test runs.',
  },
  {
    tag: 'Milestone C · Target',
    title: '3 design partners',
    body: 'Gather real workflow feedback and validate willingness to pay.',
  },
];

const VERIFIED_ITEMS = [
  { item: 'Python package', status: 'Public v0.2.2 (developer preview)' },
  { item: 'Repository', status: 'Apache-2.0 open source' },
  { item: 'Reliability demonstration', status: 'Synthetic tests and merged PR #41 (Dec 30 snapshot)' },
];

const OPEN_QUESTIONS = [
  {
    topic: 'Independent adoption',
    detail: 'Completed developer trials and external usage beyond synthetic test runs.',
  },
  {
    topic: 'Commercial demand',
    detail: 'Willingness to pay for support, team deployment, or operational controls.',
  },
  {
    topic: 'External receivers',
    detail: 'Idempotency and reconciliation behavior depend on each third-party service.',
  },
  {
    topic: 'Differentiation',
    detail: 'Competitive advantage over custom retries and workflow engines is not yet established.',
  },
  {
    topic: 'Entity & terms',
    detail: 'No funding terms agreed; legal entity setup is part of the proposed operations allocation.',
  },
];

const SECTION_LINKS = [
  { id: 'product', label: 'Product' },
  { id: 'demo', label: 'Demo' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'funding', label: 'Funding' },
];

export function InvestorsPage() {
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [selectedStep, setSelectedStep] = useState(2);
  const [activeAlloc, setActiveAlloc] = useState<string | null>(null);
  const [diligenceTab, setDiligenceTab] = useState<'verified' | 'open'>('verified');
  const [videoStarted, setVideoStarted] = useState(false);

  const handlePlayDemo = async () => {
    setVideoStarted(true);
    const el = videoRef.current;
    if (!el) return;
    try {
      await el.play();
    } catch {
      // Fall back to native controls if browser blocks programmatic playback
    }
  };

  return (
    <div className="bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Quiet document jump bar */}
      <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)]">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-5 py-3.5 text-xs sm:px-8">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <span className="font-medium text-[var(--text-primary)]">BrapAI</span>
            <span aria-hidden="true">·</span>
            <span>Private investor brief</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">December 2026</span>
          </div>
          <nav aria-label="Brief sections" className="flex items-center gap-5 sm:gap-6">
            {SECTION_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className="font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      {/* Hero / Overview */}
      <section id="product" className="scroll-mt-20">
        <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-24">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                Private investor brief · December 2026
              </div>
              <h1 className="mt-4 text-[clamp(2.25rem,4.6vw,3.75rem)] leading-[1.06] font-medium tracking-[-0.035em] text-[var(--text-primary)] [text-wrap:balance]">
                AI agents need a reliable way to act.
              </h1>
              <p className="mt-5 max-w-[50ch] text-[16px] leading-[1.65] text-[var(--text-secondary)] sm:text-[17px]">
                BrapAI is an open-source Python execution and recovery layer for developers building
                agents that interact with real systems.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-6 text-sm">
                <a
                  href="https://github.com/BrapAi/brapai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--accent-solid)] px-5 text-xs font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85 whitespace-nowrap"
                >
                  <span>Explore open source</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                </a>
                <Link
                  to="/"
                  className="group inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] whitespace-nowrap"
                >
                  <span>Product website</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    strokeWidth={1.6}
                  />
                </Link>
              </div>
            </div>

            {/* Proposed Raise Summary Card */}
            <aside className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-6 sm:p-8 lg:col-span-5">
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                Proposed pre-seed raise
              </div>
              <div className="mt-3 font-mono text-[clamp(2.5rem,4vw,3.25rem)] leading-none font-medium tracking-[-0.04em] text-[var(--text-primary)] tabular-nums">
                $50,000
              </div>
              <p className="mt-4 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                Fund engineering, independent developer validation and adoption. Early-stage, solo
                student founder in Hyderabad, India.
              </p>
              <div className="mt-6 border-t border-[var(--border-hairline)] pt-4 text-xs font-medium text-[var(--text-secondary)]">
                Proposal · No terms agreed
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* The Problem */}
      <section className="border-t border-[var(--border-hairline)]">
        <div className="mx-auto max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <div className="text-xs font-medium text-[var(--text-secondary)]">The problem</div>
              <h2 className="mt-3 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.12] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
                One lost reply.
                <br />
                Two possible outcomes.
              </h2>
              <div className="mt-5 space-y-4 max-w-[54ch] text-[15px] leading-[1.65] text-[var(--text-secondary)]">
                <p>
                  An agent asks a service to create a support ticket. The service creates it, but
                  the agent crashes before the reply arrives. Retrying blindly could create another
                  ticket; assuming success could lose the task.
                </p>
                <p>
                  Traditional logs can show a request, but a developer still needs to know which
                  work is safe to repeat and which requires review.
                </p>
              </div>
            </div>

            {/* Interactive Local Mock Workflow Trace */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)]">
                <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-3 text-xs">
                  <span className="font-medium text-[var(--text-primary)]">
                    Local mock workflow
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    Simulated
                  </span>
                </div>

                <ol className="divide-y divide-[var(--border-hairline)]">
                  {MOCK_WORKFLOW_STEPS.map((step, idx) => {
                    const active = selectedStep === idx;
                    return (
                      <li key={step.num}>
                        <button
                          type="button"
                          onClick={() => setSelectedStep(idx)}
                          className={`flex w-full items-start gap-4 px-5 py-3.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-interactive)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <span className="font-mono text-[12px] font-medium tabular-nums shrink-0 pt-0.5">
                            {step.num}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div
                              className={`text-[14px] font-medium leading-snug ${
                                active ? 'text-[var(--text-primary)]' : ''
                              }`}
                            >
                              {step.label}
                            </div>
                            <AnimatePresence initial={false}>
                              {active && (
                                <motion.p
                                  initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
                                  transition={{ duration: 0.16 }}
                                  className="overflow-hidden pt-1 text-[12.5px] leading-[1.55] text-[var(--text-secondary)]"
                                >
                                  {step.detail}
                                </motion.p>
                              )}
                            </AnimatePresence>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>

          {/* 3-Column Principles */}
          <div className="mt-16 grid grid-cols-1 gap-8 border-t border-[var(--border-hairline)] pt-10 md:grid-cols-3 md:gap-10">
            {PRINCIPLES.map((item) => (
              <div key={item.num}>
                <div className="font-mono text-[12px] text-[var(--text-secondary)]">{item.num}</div>
                <h3 className="mt-2.5 text-[17px] font-medium tracking-[-0.015em] text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-10 max-w-[70ch] text-[13px] leading-[1.6] text-[var(--text-secondary)]">
            BrapAI does not guarantee exactly-once external effects. Receiver behavior, idempotency
            and reconciliation still matter.
          </p>
        </div>
      </section>

      {/* Watch the developer demo */}
      <section id="demo" className="scroll-mt-20 border-t border-[var(--border-hairline)]">
        <div className="mx-auto max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
          <div className="max-w-[60ch]">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Watch the developer demo
            </div>
            <h2 className="mt-3 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.12] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
              See a workflow resume after interruption.
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[var(--text-secondary)]">
              58-second product demonstration recorded on v0.2.1 showing the local invoice
              simulation and its audit report.
            </p>
          </div>

          <div className="relative mt-10 aspect-video w-full overflow-hidden rounded-[20px] border border-[var(--border-hairline)] bg-white shadow-[0_24px_70px_-28px_rgba(0,0,0,0.16)] dark:border-white/12 dark:shadow-[0_32px_90px_-24px_rgba(0,0,0,0.75)]">
            <video
              ref={videoRef}
              src={DEMO_VIDEO_SRC}
              controls={videoStarted}
              playsInline
              preload="metadata"
              aria-label="BrapAI v0.2.1 local invoice simulation demo"
              onPlay={() => setVideoStarted(true)}
              className="h-full w-full bg-white object-contain"
            />
            {!videoStarted && (
              <button
                type="button"
                onClick={() => void handlePlayDemo()}
                aria-label="Play developer demo video"
                className="group absolute inset-0 flex items-center justify-center bg-black/[0.025] transition-colors duration-150 hover:bg-black/[0.06] cursor-pointer"
              >
                <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#0a0a0a] text-white shadow-[0_14px_40px_rgba(0,0,0,0.22)] transition-transform duration-150 group-hover:scale-105 sm:h-[84px] sm:w-[84px]">
                  <Play className="ml-1 h-6 w-6 fill-current sm:h-7 sm:w-7" strokeWidth={1.6} />
                </span>
              </button>
            )}
          </div>

          <p className="mt-5 max-w-[78ch] text-[12.5px] leading-[1.6] text-[var(--text-secondary)]">
            Illustrative local simulation only. The reported 40 completed steps, zero lost or
            duplicate steps and one blocked simulated email do not establish guarantees for external
            services. The final uncertainty count describes the end of the demo, not all
            intermediate states.
          </p>
        </div>
      </section>

      {/* Engineering evidence */}
      <section id="evidence" className="scroll-mt-20 border-t border-[var(--border-hairline)]">
        <div className="mx-auto max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
          <div className="max-w-[62ch]">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Engineering evidence
            </div>
            <h2 className="mt-3 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.12] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
              Open source first. Proof before claims.
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[var(--text-secondary)]">
              Public package v0.2.2 (developer preview) is available on PyPI today, adding the
              read-only Recovery Inspector, synthetic receiver-evidence examples, and MCP import
              diagnostics.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--border-hairline)] lg:grid-cols-4">
            {EVIDENCE_METRICS.map((metric) => (
              <div key={metric.label} className="bg-[var(--bg-primary)] p-6 sm:p-7">
                <div className="font-mono text-[clamp(1.75rem,3vw,2.35rem)] leading-none font-medium tracking-[-0.03em] text-[var(--text-primary)] tabular-nums">
                  {metric.value}
                </div>
                <div className="mt-3 text-[13px] text-[var(--text-secondary)]">{metric.label}</div>
              </div>
            ))}
          </div>

          <p className="mt-5 text-[12px] leading-[1.6] text-[var(--text-secondary)]">
            ¹ Dec 30, 2026, PR #41: source test results, not customer usage or production
            reliability certification. ² Dec 30 snapshot; not installs or users.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-6 text-[13.5px] font-medium">
            <a
              href="https://pypi.org/project/brapai/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--text-primary)] transition-opacity hover:opacity-75"
            >
              <span>Released package</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </a>
            <a
              href="https://github.com/BrapAi/brapai/pull/41"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              <span>Test evidence</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </a>
            <Link
              to="/docs"
              className="group inline-flex items-center gap-1.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              <span>Source and docs</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={1.6}
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Go-to-market thesis */}
      <section className="border-t border-[var(--border-hairline)]">
        <div className="mx-auto max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
          <div className="max-w-[58ch]">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Go-to-market thesis
            </div>
            <h2 className="mt-3 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.12] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
              Start with the developers who own the failure.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-10 border-t border-[var(--border-hairline)] pt-10 md:grid-cols-2">
            {GTM_ITEMS.map((item) => (
              <div key={item.title}>
                <h3 className="text-[16px] font-medium tracking-[-0.015em] text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-2.5 max-w-[54ch] text-[14.5px] leading-[1.65] text-[var(--text-secondary)]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Use of capital · proposed */}
      <section id="funding" className="scroll-mt-20 border-t border-[var(--border-hairline)]">
        <div className="mx-auto max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-[56ch]">
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                Use of capital · proposed
              </div>
              <h2 className="mt-3 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.12] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
                Turn a working foundation into validated adoption.
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.6] text-[var(--text-secondary)]">
                Illustrative allocation for owner review; no money received or spending committed.
                Focus on technical quality and direct evidence of adoption.
              </p>
            </div>

            <div className="shrink-0 sm:text-right">
              <div className="font-mono text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-medium tracking-[-0.035em] text-[var(--text-primary)] tabular-nums">
                $50K
              </div>
              <div className="mt-2 text-xs text-[var(--text-secondary)]">
                100% allocated · USD
              </div>
            </div>
          </div>

          {/* Interactive monochrome allocation bar */}
          <div
            role="group"
            aria-label="Proposed $50,000 allocation breakdown"
            className="mt-10 flex h-3 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)] gap-[2px]"
          >
            {CAPITAL_ALLOCATION.map((row) => {
              const dimmed = activeAlloc !== null && activeAlloc !== row.id;
              return (
                <button
                  key={row.id}
                  type="button"
                  aria-label={`${row.title}: ${row.amount} (${row.pct}%)`}
                  style={{ width: `${row.pct}%` }}
                  onMouseEnter={() => setActiveAlloc(row.id)}
                  onMouseLeave={() => setActiveAlloc(null)}
                  onClick={() => setActiveAlloc((prev) => (prev === row.id ? null : row.id))}
                  className={`h-full transition-opacity duration-150 cursor-pointer ${row.shade} ${
                    dimmed ? 'opacity-25' : 'opacity-100'
                  }`}
                />
              );
            })}
          </div>

          {/* Allocation ledger */}
          <div className="mt-8 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {CAPITAL_ALLOCATION.map((row) => {
              const highlighted = activeAlloc === row.id;
              return (
                <div
                  key={row.id}
                  onMouseEnter={() => setActiveAlloc(row.id)}
                  onMouseLeave={() => setActiveAlloc(null)}
                  className={`flex flex-col gap-1 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-6 px-2 -mx-2 rounded-lg ${
                    highlighted ? 'bg-[var(--bg-secondary)]' : ''
                  }`}
                >
                  <div>
                    <div className="text-[15px] font-medium text-[var(--text-primary)]">
                      {row.title}
                    </div>
                    <div className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                      {row.scope}
                    </div>
                  </div>
                  <div className="font-mono text-[14px] font-medium text-[var(--text-primary)] tabular-nums whitespace-nowrap shrink-0">
                    {row.amount} · {row.pct}%
                  </div>
                </div>
              );
            })}
          </div>

          {/* Milestones */}
          <div className="mt-16">
            <h3 className="text-xs font-medium text-[var(--text-secondary)]">
              What success would look like
            </h3>
            <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
              {MILESTONES.map((m) => (
                <div key={m.title} className="border-t border-[var(--border-hairline)] pt-5">
                  <div className="text-xs text-[var(--text-secondary)]">{m.tag}</div>
                  <div className="mt-2 text-[18px] font-medium tracking-[-0.015em] text-[var(--text-primary)]">
                    {m.title}
                  </div>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                    {m.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Diligence */}
      <section className="border-t border-[var(--border-hairline)]">
        <div className="mx-auto max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs font-medium text-[var(--text-secondary)]">Diligence</div>
              <h2 className="mt-3 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.12] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
                What is known. What remains to prove.
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Diligence view"
              className="inline-flex w-fit items-center gap-1 rounded-lg bg-[var(--bg-secondary)] p-1 border border-[var(--border-hairline)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={diligenceTab === 'verified'}
                onClick={() => setDiligenceTab('verified')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  diligenceTab === 'verified'
                    ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Verified evidence
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={diligenceTab === 'open'}
                onClick={() => setDiligenceTab('open')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  diligenceTab === 'open'
                    ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Open questions
              </button>
            </div>
          </div>

          <div className="mt-10">
            <AnimatePresence mode="wait">
              {diligenceTab === 'verified' ? (
                <motion.div
                  key="verified"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)]"
                >
                  <table className="w-full text-left text-[14px]">
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-secondary)]">
                        <th className="px-5 py-3 sm:px-6">Item</th>
                        <th className="px-5 py-3 sm:px-6">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {VERIFIED_ITEMS.map((row) => (
                        <tr key={row.item}>
                          <td className="px-5 py-4 font-medium text-[var(--text-primary)] sm:px-6">
                            {row.item}
                          </td>
                          <td className="px-5 py-4 text-[var(--text-secondary)] sm:px-6">
                            {row.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </motion.div>
              ) : (
                <motion.ul
                  key="open"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="divide-y divide-[var(--border-hairline)] rounded-2xl border border-[var(--border-hairline)]"
                >
                  {OPEN_QUESTIONS.map((q) => (
                    <li
                      key={q.topic}
                      className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8 sm:px-6"
                    >
                      <span className="text-[14px] font-medium text-[var(--text-primary)] shrink-0">
                        {q.topic}
                      </span>
                      <span className="text-[13.5px] leading-[1.55] text-[var(--text-secondary)] sm:text-right">
                        {q.detail}
                      </span>
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Founder */}
      <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-secondary)]">
        <div className="mx-auto max-w-[1160px] px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="text-xs font-medium text-[var(--text-secondary)]">Founder</div>
              <h2 className="mt-3 text-[clamp(1.65rem,2.8vw,2.2rem)] leading-[1.14] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
                Sarvepalli Prudhvi Aditya
              </h2>
              <p className="mt-2 text-[14.5px] font-medium text-[var(--text-primary)]">
                Solo founder · B.Tech student · Hyderabad, India
              </p>
              <p className="mt-3 max-w-[52ch] text-[14.5px] leading-[1.6] text-[var(--text-secondary)]">
                Building developer infrastructure with open, reproducible engineering evidence.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm font-medium shrink-0">
              <a
                href="https://www.linkedin.com/in/s-prudhvi-aditya/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--text-primary)] transition-opacity hover:opacity-75"
              >
                <span>Founder profile</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </a>
              <a
                href="https://github.com/BrapAi/brapai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </a>
            </div>
          </div>

          <p className="mt-12 border-t border-[var(--border-hairline)] pt-6 text-xs leading-[1.6] text-[var(--text-secondary)]">
            BrapAI · Private draft for founder review · Metrics dated December 30, 2026. Forward
            only after review and sharing approval.
          </p>
        </div>
      </section>
    </div>
  );
}
