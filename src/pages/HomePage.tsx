import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { InteractivePromptPlayground } from '../components/InteractivePromptPlayground';
import { HistoryTimelineSection } from '../components/HistoryTimelineSection';
import { RecoverySection } from '../components/RecoverySection';
import { IntegrationsPreviewSection } from '../components/IntegrationsPreviewSection';
import { InstallTabsSection } from '../components/InstallTabsSection';

export function HomePage() {
  return (
    <div className="bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Main Interactive Hero Experience */}
      <section className="relative flex min-h-[calc(100svh-100px)] flex-col items-center justify-center px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto flex w-full max-w-[820px] flex-col items-center text-center">
          {/* Static Large Transparent Hero Logo */}
          <div className="mb-7 flex items-center justify-center">
            <img
              src="/assets/aistudio/brapai-logo-v2-hd.png"
              alt="BrapAI emblem"
              referrerPolicy="no-referrer"
              className="h-20 w-auto sm:h-24 object-contain invert dark:invert-0 select-none"
            />
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="text-[clamp(2.25rem,5.2vw,3.75rem)] leading-[1.06] font-medium tracking-[-0.035em] text-[var(--text-primary)]"
          >
            Give your AI tools
            <br />a safer way to act.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 max-w-[46ch] text-[15px] leading-[1.6] text-[var(--text-secondary)] sm:text-[17px]"
          >
            Check actions, review decisions and recover interrupted work locally.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 w-full"
          >
            <InteractivePromptPlayground mode="hero" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.32, delay: 0.2 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm"
          >
            <a
              href="#get-started"
              className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70"
            >
              <span>Get started</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </a>
            <a
              href="https://github.com/BrapAi/brapai"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              <span>View GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          </motion.div>

          <div className="mt-12 text-xs text-[var(--text-secondary)]">
            Open source · Apache 2.0
          </div>
        </div>
      </section>

      {/* Section A — See what happened */}
      <HistoryTimelineSection />

      {/* Section B — Continue where you stopped */}
      <RecoverySection />

      {/* Section C — Use the tools you already know */}
      <IntegrationsPreviewSection />

      {/* Section D — Start locally */}
      <InstallTabsSection />

      {/* Closing Section */}
      <section className="border-t border-[var(--border-hairline)]">
        <div className="mx-auto max-w-[1160px] px-5 py-28 text-center sm:px-8 sm:py-36">
          <h2 className="text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.08] font-medium tracking-[-0.035em] text-[var(--text-primary)]">
            Build with confidence.
          </h2>
          <p className="mx-auto mt-5 max-w-[44ch] text-[15px] leading-[1.6] text-[var(--text-secondary)] sm:text-[17px]">
            Explore BrapAI and bring more visibility to the actions your AI tools perform.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/docs"
              className="inline-flex h-10 items-center rounded-full bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85"
            >
              Get started
            </Link>
            <a
              href="https://github.com/BrapAi/brapai"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center rounded-full border border-[var(--border-hairline)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
            >
              Explore GitHub
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
