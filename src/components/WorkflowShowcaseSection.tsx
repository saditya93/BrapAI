import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface DemoVideo {
  id: string;
  indexLabel: string;
  category: string;
  title: string;
  description: string;
  src: string;
  poster: string;
  posterAlt: string;
  surfaceClass: string;
  playButtonClass: string;
}

const DEMO_VIDEOS: DemoVideo[] = [
  {
    id: 'invoices',
    indexLabel: '01',
    category: 'Crash recovery',
    title: 'Invoices demo',
    description: 'Resume an interrupted 40-step run at step 23 with zero lost or duplicated steps.',
    src: '/assets/aistudio/BrapAI-Meet_773bef6d.mp4',
    poster: '/assets/aistudio/the-missing-receipt-cover.jpg',
    posterAlt: 'Terminal frame from the BrapAI invoices crash-and-resume demo showing resumed at step 23, 0 lost, 0 duplicated.',
    surfaceClass: 'bg-white',
    playButtonClass:
      'bg-[#0a0a0a] text-white shadow-[0_18px_48px_rgba(0,0,0,0.28)] ring-1 ring-black/10',
  },
  {
    id: 'tickets',
    indexLabel: '02',
    category: 'Duplicate prevention',
    title: 'Tickets demo',
    description: 'Detect and block duplicate ticket creation when a service reply is dropped.',
    src: '/assets/aistudio/BrapAI-One-Ticket_45cf470a.mp4',
    poster: '/assets/aistudio/tickets-demo-cover.jpg',
    posterAlt: 'Linux terminal frame from the BrapAI tickets demo showing DUPLICATE Operation already recorded.',
    surfaceClass: 'bg-[#0c0c0e]',
    playButtonClass:
      'bg-white text-[#0a0a0a] shadow-[0_18px_48px_rgba(0,0,0,0.55)] ring-1 ring-white/25',
  },
];

export function WorkflowShowcaseSection() {
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  const activeDemo = DEMO_VIDEOS[activeIdx];

  useEffect(() => {
    setHasStarted(false);
    const el = videoRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
  }, [activeIdx]);

  const handleSelect = (idx: number) => {
    if (idx === activeIdx) return;
    setActiveIdx(idx);
  };

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + DEMO_VIDEOS.length) % DEMO_VIDEOS.length);
  };

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % DEMO_VIDEOS.length);
  };

  const handleStart = async () => {
    setHasStarted(true);
    const el = videoRef.current;
    if (!el) return;
    try {
      await el.play();
    } catch {
      // Allow user to press native play if the browser blocks programmatic playback.
    }
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    }
  };

  return (
    <section
      id="workflow-demo"
      aria-labelledby="workflow-demo-heading"
      className="w-full border-y border-[var(--border-hairline)] bg-[var(--bg-secondary)] dark:bg-[#0f0f11]"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 py-24 sm:px-8 sm:py-32 lg:px-10 lg:py-36">
        {/* Editorial header row */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[640px]">
            <h2
              id="workflow-demo-heading"
              className="text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.06] font-medium tracking-[-0.035em] text-[var(--text-primary)] [text-wrap:balance]"
            >
              See BrapAI in action.
            </h2>
            <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.6] text-[var(--text-secondary)] sm:text-[17px]">
              Two unedited local runs — crash recovery on invoices, and duplicate prevention on
              support tickets.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="font-mono text-[13px] tracking-[0.02em] text-[var(--text-secondary)] tabular-nums">
              {activeDemo.indexLabel} / {String(DEMO_VIDEOS.length).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous demo"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-interactive)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-primary)] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next demo"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-interactive)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-primary)] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>

        {/* Full-width video stage */}
        <div
          role="tabpanel"
          id={`demo-panel-${activeDemo.id}`}
          aria-labelledby={`demo-tab-${activeDemo.id}`}
          className="mt-10 sm:mt-12"
        >
          <div
            className={`relative aspect-video w-full overflow-hidden rounded-[20px] border border-black/[0.08] shadow-[0_32px_90px_-32px_rgba(0,0,0,0.22)] transition-colors duration-200 sm:rounded-[24px] dark:border-white/[0.1] dark:shadow-[0_40px_110px_-28px_rgba(0,0,0,0.82)] ${activeDemo.surfaceClass}`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDemo.id}
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className={`relative h-full w-full ${activeDemo.surfaceClass}`}
              >
                <video
                  ref={videoRef}
                  src={activeDemo.src}
                  poster={activeDemo.poster}
                  controls={hasStarted}
                  playsInline
                  preload="metadata"
                  aria-label={activeDemo.title}
                  onPlay={() => setHasStarted(true)}
                  className={`h-full w-full object-contain ${activeDemo.surfaceClass}`}
                />

                {!hasStarted && (
                  <button
                    type="button"
                    onClick={() => void handleStart()}
                    aria-label={`Play ${activeDemo.title}`}
                    className="group absolute inset-0 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--text-primary)] cursor-pointer"
                  >
                    <img
                      src={activeDemo.poster}
                      alt={activeDemo.posterAlt}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover select-none"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-black/[0.04] transition-colors duration-150 group-hover:bg-black/[0.12]"
                    />
                    <span
                      className={`absolute flex h-[76px] w-[76px] items-center justify-center rounded-full transition-transform duration-150 group-hover:scale-105 sm:h-[90px] sm:w-[90px] ${activeDemo.playButtonClass}`}
                    >
                      <Play className="ml-1 h-6 w-6 fill-current sm:h-7 sm:w-7" strokeWidth={1.6} />
                    </span>
                  </button>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Real-frame thumbnail selector */}
        <div
          role="tablist"
          aria-label="Product demos"
          onKeyDown={handleTabKeyDown}
          className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 md:grid-cols-2 lg:gap-5"
        >
          {DEMO_VIDEOS.map((demo, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={demo.id}
                id={`demo-tab-${demo.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`demo-panel-${demo.id}`}
                onClick={() => handleSelect(idx)}
                className={`group flex items-center gap-4 rounded-[16px] border p-3.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-primary)] sm:gap-5 sm:p-4 cursor-pointer ${
                  active
                    ? 'border-[var(--text-primary)] bg-[var(--bg-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-primary)]/60 hover:border-[var(--border-strong)] hover:bg-[var(--bg-primary)]'
                }`}
              >
                <div
                  className={`relative aspect-video w-28 shrink-0 overflow-hidden rounded-[10px] border border-[var(--border-hairline)] sm:w-40 ${demo.surfaceClass}`}
                >
                  <img
                    src={demo.poster}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover transition-opacity duration-150 select-none ${
                      active ? 'opacity-100' : 'opacity-75 group-hover:opacity-100'
                    }`}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">
                    <span className="font-mono tabular-nums">{demo.indexLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{demo.category}</span>
                  </div>
                  <h3 className="mt-1 text-[17px] font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-[18px]">
                    {demo.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[13px] leading-[1.5] text-[var(--text-secondary)] sm:text-[14px]">
                    {demo.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
