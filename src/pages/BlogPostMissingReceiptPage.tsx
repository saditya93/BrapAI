import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, Copy, Play } from 'lucide-react';
const EP01_COVER_SRC = '/assets/aistudio/the-missing-receipt-cover.jpg';

const DEMO_VIDEO_SRC = '/assets/aistudio/BrapAI-Meet_773bef6d.mp4';
const TAGS = ['AI Agents', 'Python', 'MCP', 'Crash Recovery', 'Open Source'];
const CHALLENGE_COMMANDS = `python -m pip install .\nbrapai check\nbrapai demo --no-color`;

export function BlogPostMissingReceiptPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoStarted, setVideoStarted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handlePlay = async () => {
    setVideoStarted(true);
    const el = videoRef.current;
    if (!el) return;
    try {
      await el.play();
    } catch {
      // Fall back to native play control
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CHALLENGE_COMMANDS);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure in restricted contexts
    }
  };

  return (
    <article className="bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Top breadcrumb */}
      <div className="mx-auto max-w-[1040px] px-5 pt-10 sm:px-8 sm:pt-14">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
          <span>The Agent Files</span>
        </Link>
      </div>

      {/* Article Header */}
      <header className="mx-auto max-w-[740px] px-5 pt-8 sm:px-8 sm:pt-10">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span className="font-mono font-medium text-[var(--text-primary)]">Episode 01</span>
          <span aria-hidden="true">·</span>
          <span>The Agent Files</span>
        </div>

        <h1 className="mt-4 text-[clamp(2.1rem,4.4vw,3.35rem)] leading-[1.08] font-medium tracking-[-0.035em] text-[var(--text-primary)] [text-wrap:balance]">
          The Agent Files: The Missing Receipt
        </h1>

        <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-secondary)]">
          {TAGS.map((tag, idx) => (
            <React.Fragment key={tag}>
              {idx > 0 && <span aria-hidden="true">·</span>}
              <span>{tag}</span>
            </React.Fragment>
          ))}
        </div>
      </header>

      {/* Monochrome Cover Image */}
      <div className="mx-auto mt-10 max-w-[1040px] px-5 sm:px-8 sm:mt-12">
        <div className="aspect-video w-full overflow-hidden rounded-[20px] border border-[var(--border-hairline)] bg-white">
          <img
            src={EP01_COVER_SRC}
            alt="BrapAI v0.2.1 terminal showing resumed at step 23, 0 lost, 0 duplicated, and blocked hidden email action"
            referrerPolicy="no-referrer"
            className="h-full w-full bg-white object-contain"
          />
        </div>
      </div>

      {/* Opening Prose */}
      <div className="mx-auto mt-14 max-w-[740px] space-y-6 px-5 text-[16.5px] leading-[1.78] text-[var(--text-secondary)] sm:px-8">
        <p className="font-mono text-[13px] font-medium text-[var(--text-primary)]">
          It&apos;s 2:13 AM.
        </p>

        <p>
          Imagine an AI agent working through 40 invoices while its developer sleeps. Twenty-three
          steps are recorded. The next request is sent.
        </p>

        <p className="text-[var(--text-primary)] font-medium">The screen goes silent.</p>

        <p>
          When the agent restarts, it remembers the task. But it cannot answer one question:
        </p>

        <blockquote className="py-2 text-[clamp(1.35rem,2.6vw,1.8rem)] leading-[1.28] font-medium tracking-[-0.025em] text-[var(--text-primary)]">
          Did the last action actually happen?
        </blockquote>

        <p>
          Retry the request, and you could create a duplicate. Skip it, and you could leave the
          task incomplete.
        </p>

        <p>A better model alone cannot tell you which outcome occurred.</p>

        {/* Solution Section */}
        <section className="pt-8">
          <h2 className="text-[clamp(1.45rem,2.4vw,1.85rem)] leading-[1.18] font-medium tracking-[-0.025em] text-[var(--text-primary)]">
            The missing layer
          </h2>
          <div className="mt-4 space-y-5">
            <p>
              AI agents are becoming capable of acting on real systems. Their execution history
              needs to survive interruptions, too.
            </p>
            <p>
              BrapAI is an open-source Python execution and recovery layer built around this
              problem. It preserves recorded progress locally, provides controls for configured tool
              calls and distinguishes completed work from uncertain outcomes.
            </p>
          </div>
        </section>
      </div>

      {/* 58-second BrapAI Demo Video — placed below the solution section */}
      <div className="mx-auto my-12 max-w-[1040px] px-5 sm:my-16 sm:px-8">
        <div className="relative aspect-video w-full overflow-hidden rounded-[20px] border border-[var(--border-hairline)] bg-white shadow-[0_24px_70px_-28px_rgba(0,0,0,0.16)] dark:border-white/12 dark:shadow-[0_32px_90px_-24px_rgba(0,0,0,0.75)]">
          <video
            ref={videoRef}
            src={DEMO_VIDEO_SRC}
            controls={videoStarted}
            playsInline
            preload="metadata"
            aria-label="58-second BrapAI v0.2.1 crash-and-resume demo"
            onPlay={() => setVideoStarted(true)}
            className="h-full w-full bg-white object-contain"
          />
          {!videoStarted && (
            <button
              type="button"
              onClick={() => void handlePlay()}
              aria-label="Play 58-second BrapAI demo video"
              className="group absolute inset-0 flex items-center justify-center bg-black/[0.025] transition-colors duration-150 hover:bg-black/[0.06] cursor-pointer"
            >
              <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#0a0a0a] text-white shadow-[0_14px_40px_rgba(0,0,0,0.22)] transition-transform duration-150 group-hover:scale-105 sm:h-[84px] sm:w-[84px]">
                <Play className="ml-1 h-6 w-6 fill-current sm:h-7 sm:w-7" strokeWidth={1.6} />
              </span>
            </button>
          )}
        </div>
        <p className="mt-3 text-center text-xs text-[var(--text-secondary)]">
          58-second BrapAI v0.2.1 local invoice simulation and generated audit report.
        </p>
      </div>

      {/* Remaining Article Prose */}
      <div className="mx-auto max-w-[740px] space-y-6 px-5 pb-20 text-[16.5px] leading-[1.78] text-[var(--text-secondary)] sm:px-8 sm:pb-28">
        <section>
          <h2 className="text-[clamp(1.45rem,2.4vw,1.85rem)] leading-[1.18] font-medium tracking-[-0.025em] text-[var(--text-primary)]">
            See the difference
          </h2>
          <div className="mt-4 space-y-5">
            <p>
              In BrapAI v0.2.1&apos;s local 40-step simulation, a workflow stops after 23 steps and
              resumes to completion. Recorded work is not duplicated in that demonstration.
            </p>
            <p>
              Real external writes require an additional question: what evidence does the receiving
              service provide? A recovery record alone cannot establish exactly-once delivery. When
              the outcome is uncertain, verify it before retrying.
            </p>
          </div>
        </section>

        <section className="pt-8">
          <h2 className="text-[clamp(1.45rem,2.4vw,1.85rem)] leading-[1.18] font-medium tracking-[-0.025em] text-[var(--text-primary)]">
            Your challenge
          </h2>
          <p className="mt-4">
            From a trusted{' '}
            <a
              href="https://github.com/BrapAi/brapai/tree/v0.2.1"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:decoration-[var(--text-primary)]"
            >
              v0.2.1 source checkout
            </a>
            , activate a fresh Python 3.10+ virtual environment and run:
          </p>

          <div className="my-6 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)]">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-2 text-xs text-[var(--text-secondary)]">
              <span className="font-mono">Shell</span>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto px-4 py-4 font-mono text-[13.5px] leading-[1.75] text-[var(--text-primary)]">
              <code>{CHALLENGE_COMMANDS}</code>
            </pre>
          </div>

          <p>
            Inspect the generated audit report. The simulated workflow sends no real email.
          </p>
          <p className="mt-4 text-[var(--text-primary)]">
            Think about your own agent: which action would you least want it to repeat?
          </p>
        </section>

        {/* The next file teaser */}
        <section className="mt-12 border-t border-[var(--border-hairline)] pt-10">
          <div className="text-xs font-medium text-[var(--text-secondary)]">The next file</div>
          <div className="mt-4 space-y-3">
            <p>
              Four agents wake up simultaneously. Every one wants to perform the same action.
            </p>
            <p>Only one should succeed.</p>
            <p>What would your system do?</p>
          </div>
          <p className="mt-5 font-medium text-[var(--text-primary)]">
            Episode 02: Four Agents. One Action. Coming next.
          </p>
        </section>

        {/* Footer links */}
        <footer className="mt-12 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[var(--border-hairline)] pt-8 text-sm">
          <a
            href="https://github.com/BrapAi/brapai"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)] transition-opacity hover:opacity-75"
          >
            <span>Explore BrapAI on GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
          <span aria-hidden="true" className="text-[var(--border-strong)]">
            ·
          </span>
          <a
            href="https://pypi.org/project/brapai/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <span>Install from PyPI</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
          <span aria-hidden="true" className="text-[var(--border-strong)]">
            ·
          </span>
          <a
            href="https://brapai.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <span>Visit BrapAI</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
        </footer>
      </div>
    </article>
  );
}
