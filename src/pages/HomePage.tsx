import React, { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { InteractivePromptPlayground } from '../components/InteractivePromptPlayground';
import { HistoryTimelineSection } from '../components/HistoryTimelineSection';
import { RecoverySection } from '../components/RecoverySection';
import { IntegrationsPreviewSection } from '../components/IntegrationsPreviewSection';
import { InstallTabsSection } from '../components/InstallTabsSection';
import { SupportedLogoMarquee } from '../components/SupportedLogoMarquee';
import { ValidationSection } from '../components/ValidationSection';
import { WaitlistSection } from '../components/WaitlistSection';
import { ShowcaseDemoSection } from '../components/ShowcaseDemoSection';
import { WorkflowShowcaseSection } from '../components/WorkflowShowcaseSection';
import { CodeBlock } from '../components/CodeBlock';
import timeoutRetryExample from '../examples/timeout_retry.py?raw';
import spaceBackdropImg from '../assets/images/brapai_space_backdrop_1798088366691.jpg';

const LOGO_SRC = '/assets/aistudio/brapai-logo-v2-hd.png';
const INTRO_SEEN_KEY = 'brapai-intro-seen';

function hasSeenIntro(): boolean {
  try {
    return localStorage.getItem(INTRO_SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

function markIntroSeen() {
  try {
    const consentRaw = localStorage.getItem('brapai-cookie-consent');
    const allowPreferences = consentRaw ? JSON.parse(consentRaw)?.preferences !== false : true;
    if (allowPreferences) {
      localStorage.setItem(INTRO_SEEN_KEY, 'true');
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

/**
 * Isolated component so useScroll({ target: introRef }) only mounts
 * when the intro <section> is actually rendered and hydrated in the DOM.
 */
function RocketLaunchIntro({
  onLaunch,
  onSkip,
}: {
  onLaunch: () => void;
  onSkip: () => void;
}) {
  const introRef = useRef<HTMLElement>(null);

  const { scrollYProgress: introProgress } = useScroll({
    target: introRef,
    offset: ['start start', 'end start'],
  });

  const smoothIntro = useSpring(introProgress, {
    stiffness: 200,
    damping: 26,
    restDelta: 0.001,
  });

  // Record completion once the user scrolls past the logo launch (applies to next visit)
  useMotionValueEvent(introProgress, 'change', (latest) => {
    if (latest >= 0.7) {
      markIntroSeen();
    }
  });

  // Rocket launch trajectory: brief anticipation dip, then accelerating upward blast-off
  const rocketY = useTransform(smoothIntro, [0, 0.14, 0.45, 0.85, 1], [0, 14, -95, -360, -520]);
  const rocketScale = useTransform(smoothIntro, [0, 0.14, 0.5, 0.9], [1, 0.94, 1.06, 0.86]);
  const rocketOpacity = useTransform(smoothIntro, [0, 0.62, 0.9], [1, 1, 0]);

  // Monochrome exhaust plume igniting and stretching downward during lift-off
  const plumeOpacity = useTransform(smoothIntro, [0, 0.08, 0.22, 0.68, 0.9], [0, 0.35, 1, 0.85, 0]);
  const plumeScaleY = useTransform(smoothIntro, [0, 0.14, 0.45, 0.85], [0.1, 0.45, 1.65, 2.5]);
  const sideTrailScaleY = useTransform(smoothIntro, [0, 0.16, 0.5, 0.85], [0, 0.3, 1.4, 2.2]);

  // Ambient vertical speed lines rushing past the launch axis
  const linesOpacity = useTransform(smoothIntro, [0, 0.12, 0.4, 0.75, 0.95], [0, 0.25, 0.65, 0.35, 0]);
  const linesY = useTransform(smoothIntro, [0, 1], [-40, 180]);

  // Scroll cue fades out immediately once scrolling begins
  const cueOpacity = useTransform(smoothIntro, [0, 0.12], [1, 0]);

  return (
    <section
      ref={introRef}
      aria-label="BrapAI launch intro"
      className="relative flex min-h-[calc(100svh-100px)] w-full flex-col items-center justify-center overflow-hidden px-5 py-16 sm:px-8"
    >
      {/* Monochrome launch-axis speed streaks */}
      <motion.div
        style={{ opacity: linesOpacity, y: linesY }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="relative h-full w-[320px] sm:w-[460px]">
          <span className="absolute top-[12%] left-[8%] h-24 w-px bg-gradient-to-b from-transparent via-[var(--border-strong)] to-transparent" />
          <span className="absolute top-[28%] left-[22%] h-32 w-px bg-gradient-to-b from-transparent via-[var(--text-primary)]/40 to-transparent" />
          <span className="absolute top-[18%] right-[22%] h-32 w-px bg-gradient-to-b from-transparent via-[var(--text-primary)]/40 to-transparent" />
          <span className="absolute top-[10%] right-[8%] h-24 w-px bg-gradient-to-b from-transparent via-[var(--border-strong)] to-transparent" />
          <span className="absolute bottom-[20%] left-[15%] h-28 w-px bg-gradient-to-b from-transparent via-[var(--border-strong)] to-transparent" />
          <span className="absolute bottom-[22%] right-[15%] h-28 w-px bg-gradient-to-b from-transparent via-[var(--border-strong)] to-transparent" />
        </div>
      </motion.div>

      {/* Rocket Emblem + Monochrome Thrust Plume (no text beneath) */}
      <motion.div
        style={{ y: rocketY, scale: rocketScale, opacity: rocketOpacity }}
        className="relative flex flex-col items-center justify-center"
      >
        <div className="relative overflow-hidden py-1">
          <motion.div
            initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 0.9, opacity: 0 }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1 }}
            transition={{
              clipPath: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
              scale: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: 0.45, ease: 'easeOut' },
            }}
          >
            <img
              src={LOGO_SRC}
              alt="BrapAI emblem"
              referrerPolicy="no-referrer"
              className="h-32 w-auto sm:h-44 md:h-52 object-contain invert dark:invert-0 select-none"
            />
          </motion.div>

          {/* Initial crisp scan-line reveal sweep */}
          <motion.span
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: '-120%', opacity: [0, 0.95, 0] }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[var(--text-primary)]"
          />
        </div>

        {/* Pure Monochrome Rocket Thrust Plume */}
        <motion.div
          style={{ opacity: plumeOpacity }}
          aria-hidden="true"
          className="pointer-events-none absolute top-[82%] left-1/2 flex -translate-x-1/2 items-start justify-center gap-6 sm:gap-9"
        >
          {/* Left wing booster trail */}
          <motion.span
            style={{ scaleY: sideTrailScaleY }}
            className="mt-2 h-24 w-[2px] origin-top rounded-full bg-gradient-to-b from-[var(--text-primary)]/80 via-[var(--text-secondary)]/40 to-transparent sm:h-32"
          />
          {/* Center core exhaust beam */}
          <motion.span
            style={{ scaleY: plumeScaleY }}
            className="h-32 w-[3px] origin-top rounded-full bg-gradient-to-b from-[var(--text-primary)] via-[var(--text-primary)]/50 to-transparent sm:h-44"
          />
          {/* Right wing booster trail */}
          <motion.span
            style={{ scaleY: sideTrailScaleY }}
            className="mt-2 h-24 w-[2px] origin-top rounded-full bg-gradient-to-b from-[var(--text-primary)]/80 via-[var(--text-secondary)]/40 to-transparent sm:h-32"
          />
        </motion.div>

        {/* Subtle monochrome ignition glow halo */}
        <motion.span
          style={{ opacity: plumeOpacity, scaleY: plumeScaleY }}
          aria-hidden="true"
          className="pointer-events-none absolute top-[85%] left-1/2 h-28 w-16 -translate-x-1/2 origin-top rounded-full bg-gradient-to-b from-[var(--text-primary)]/20 to-transparent blur-xl sm:h-36 sm:w-20"
        />
      </motion.div>

      {/* Subtle skip intro option */}
      <motion.button
        type="button"
        onClick={onSkip}
        style={{ opacity: cueOpacity }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45, duration: 0.35 }}
        className="absolute top-5 right-5 rounded-full px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-interactive)] hover:text-[var(--text-primary)] sm:top-6 sm:right-8 cursor-pointer"
      >
        Skip intro
      </motion.button>

      {/* Minimal scroll cue */}
      <motion.button
        type="button"
        onClick={onLaunch}
        style={{ opacity: cueOpacity }}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.75, duration: 0.4 }}
        className="absolute bottom-8 inline-flex flex-col items-center gap-2 text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
      >
        <span>Scroll to launch</span>
        <motion.span
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
          className="inline-flex"
        >
          <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
        </motion.span>
      </motion.button>
    </section>
  );
}

export function HomePage() {
  const prefersReducedMotion = useReducedMotion();
  const location = useLocation();
  const jumpToWaitlist =
    location.hash === '#early-access' ||
    new URLSearchParams(location.search).get('waitlist') === 'open' ||
    Boolean((location.state as { openWaitlist?: boolean } | null)?.openWaitlist);
  // Latch on mount so completing the launch never causes a mid-scroll layout jump
  const [showIntro, setShowIntro] = useState<boolean>(() => !hasSeenIntro() && !jumpToWaitlist);
  const heroRef = useRef<HTMLElement>(null);

  const shouldRenderIntro = showIntro && !prefersReducedMotion && !jumpToWaitlist;

  const handleLaunchToHero = () => {
    markIntroSeen();
    heroRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSkipIntro = () => {
    markIntroSeen();
    setShowIntro(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div className="bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Stage 1: One-Time Full-Viewport Logo Rocket Launch Intro (new visitors only) */}
      {shouldRenderIntro && (
        <RocketLaunchIntro onLaunch={handleLaunchToHero} onSkip={handleSkipIntro} />
      )}

      {/* Stage 2: Full-Size Unclipped Interactive Hero Section */}
      <section
        ref={heroRef}
        className={`relative flex w-full scroll-mt-16 flex-col items-center justify-center px-5 py-28 sm:px-8 sm:py-40 lg:py-44 ${
          shouldRenderIntro
            ? 'min-h-[calc(100svh-64px)] border-t border-[var(--border-hairline)]'
            : 'min-h-[calc(100svh-100px)]'
        }`}
      >
        <div className="mx-auto flex w-full max-w-[960px] flex-col items-center text-center">
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-[clamp(2.6rem,6.2vw,4.75rem)] leading-[1.04] font-medium tracking-[-0.04em] text-[var(--text-primary)]"
          >
            Your agent timed out.
            <br />Did the write happen?
          </motion.h1>
          <p className="mt-6 max-w-[640px] text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Check before you retry. BrapAI records routed tool calls in a local SQLite ledger,
            holds uncertain outcomes for review, and lets you inspect what happened.
          </p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="mt-14 w-full sm:mt-16"
          >
            <InteractivePromptPlayground mode="hero" />
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-14 flex flex-wrap items-center justify-center gap-8 text-sm"
          >
            <a
              href="#check-before-retry"
              className="group inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)] transition-opacity hover:opacity-75"
            >
              <span>See the timeout demo</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={1.5}
              />
            </a>
            <a
              href="https://github.com/BrapAi/brapai"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              <span>Explore GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
            <a
              href="https://marketplace.visualstudio.com/items?itemName=BrapAI.brapai&ssr=false#overview"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              <span>Download in VS Code</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45, delay: 0.26 }}
            className="mt-16 text-xs text-[var(--text-secondary)]"
          >
            v0.2.2 · Open source · Apache 2.0
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.55, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 flex w-full justify-center"
          >
            <SupportedLogoMarquee />
          </motion.div>
        </div>
      </section>

      <section id="check-before-retry" aria-labelledby="timeout-demo-title" className="scroll-mt-24 border-t border-[var(--border-hairline)]">
        <div className="mx-auto max-w-[1160px] px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-[800px]">
            <p className="text-xs font-mono text-[var(--text-secondary)]">LOCAL SYNTHETIC DEMO · v0.2.2</p>
            <h2 id="timeout-demo-title" className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-tight tracking-tight">
              Check before you retry.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[var(--text-secondary)]">
              The receiver writes a fictional ticket, but the reply is lost. With a blind retry,
              it writes twice. With the same configured operation key routed through BrapAI,
              the uncertain action remains held for review. We tested both paths with the released package.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-5">
                <p className="text-xs font-mono text-[var(--text-secondary)]">BLIND RETRY</p>
                <p className="mt-2 text-3xl font-medium">2 writes</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">Receipt lost; the next attempt writes again.</p>
              </div>
              <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-5">
                <p className="text-xs font-mono text-[var(--text-secondary)]">SAME KEY · REVIEW REQUIRED</p>
                <p className="mt-2 text-3xl font-medium">1 write</p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">The repeat is refused as UNCERTAIN; no second dispatch in the fixture.</p>
              </div>
            </div>

            <h3 className="mt-10 text-lg font-medium">Run it locally (Python 3.10+)</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              In an activated virtual environment, install BrapAI v0.2.2. Copy the script as
              <code className="ml-1 font-mono">timeout_retry.py</code>, then run it. No account, network service, or real ticket.
            </p>
            <div className="mt-4 space-y-4 min-w-0">
              <CodeBlock language="bash" filename="Terminal" code={'python -m pip install "brapai==0.2.2"\npython timeout_retry.py'} />
              <CodeBlock language="python" filename="timeout_retry.py" code={timeoutRetryExample} />
              <CodeBlock language="text" filename="Observed output" code={'UNCERTAIN UNCERTAIN receiver writes: 1\nInspect: brapai --db "<temporary path>/agent.sqlite" recovery --json'} />
            </div>
            <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)]">
              Run the printed inspection command to see the recorded uncertain step without replaying it.
              The example creates disposable local databases and prints their location.
              Its explicit approval is for the fictional ticket fixture, not an automatic production approval.
            </p>
            <div className="mt-8 rounded-xl border border-[var(--border-hairline)] p-5">
              <h3 className="text-base font-medium">When an operation key cannot help</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Keep the same operation identity, scope, ledger, tool and arguments when checking a repeat.
                A different key, a separate ledger, or a call that bypasses the runtime is outside this
                duplicate-detection boundary. An uncertain result still needs authoritative receiver evidence
                before retrying or recording completion. BrapAI is not an exactly-once guarantee or a sandbox.
                v0.2.2 is a developer preview (alpha).
              </p>
              <a href="https://github.com/BrapAi/brapai/blob/v0.2.2/docs/RELIABILITY.md#receiver-evidence-coverage-lab"
                 target="_blank" rel="noopener noreferrer"
                 className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[var(--text-primary)]">
                Read the reproducible receiver-evidence lab <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
            <a href="#get-started" className="mt-7 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)]">
              Explore installation options <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Stage 3: Cursor-inspired interactive workspace demo window */}
      <ShowcaseDemoSection />

      {/* Stage 4: Devin.ai-inspired 4-stage interactive workflow demo with editorial photography */}
      <WorkflowShowcaseSection />

      {/* Section A — See what happened */}
      <HistoryTimelineSection />

      {/* Section B — Continue where you stopped */}
      <RecoverySection />

      {/* Section C — Use the tools you already know */}
      <IntegrationsPreviewSection />

      {/* Section D — Start locally */}
      <InstallTabsSection />

      {/* Section E — Verified Windows development results */}
      <ValidationSection />

      {/* Section F — Discreet Pro Early Access Waitlist */}
      <WaitlistSection />

      {/* Closing Deep-Space Tagline & CTA Section */}
      <section
        aria-label="BrapAI closing statement"
        className="relative overflow-hidden border-t border-[var(--border-hairline)] bg-[#050506] text-white"
      >
        <img
          src={spaceBackdropImg}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/30 to-black/65"
        />

        <div className="relative z-10 mx-auto max-w-[1160px] px-5 py-32 text-center sm:px-8 sm:py-44">
          <motion.h2
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-[26ch] text-[clamp(1.85rem,4vw,3.1rem)] leading-[1.16] font-medium tracking-[-0.032em] text-white [text-wrap:balance]"
          >
            Wherever artificial intelligence takes action, BrapAI provides the infrastructure behind
            it.
          </motion.h2>
          <p className="mx-auto mt-6 max-w-[46ch] text-[15px] leading-[1.6] text-white/75 sm:text-[17px]">
            Explore BrapAI and bring more visibility to the actions your AI tools perform.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/docs"
              className="inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-medium text-[#0a0a0a] transition-opacity hover:opacity-85"
            >
              Get started
            </Link>
            <a
              href="https://github.com/BrapAi/brapai"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center rounded-full border border-white/25 bg-black/25 px-5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:border-white/55 hover:bg-white/10"
            >
              Explore GitHub
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
