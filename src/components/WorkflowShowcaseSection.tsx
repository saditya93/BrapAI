import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface DemoVideo {
  id: string;
  title: string;
  src: string;
}

const DEMO_VIDEOS: DemoVideo[] = [
  {
    id: 'invoices',
    title: 'Invoices demo',
    src: '/assets/aistudio/BrapAI-Meet_773bef6d.mp4',
  },
  {
    id: 'tickets',
    title: 'Tickets demo',
    src: '/assets/aistudio/BrapAI-One-Ticket_45cf470a.mp4',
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
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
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
      // Allow user to press native play if browser blocks programmatic playback
    }
  };

  return (
    <section
      id="workflow-demo"
      aria-labelledby="workflow-demo-heading"
      className="border-t border-[var(--border-hairline)] bg-[var(--bg-primary)]"
    >
      <div className="mx-auto max-w-[1200px] px-5 py-28 sm:px-8 sm:py-36">
        {/* Centered OpenAI-style section header + clean switcher */}
        <div className="flex flex-col items-center text-center">
          <h2
            id="workflow-demo-heading"
            className="text-[clamp(2rem,3.8vw,3rem)] leading-[1.08] font-medium tracking-[-0.032em] text-[var(--text-primary)]"
          >
            Demos
          </h2>

          <div
            role="tablist"
            aria-label="Product demos"
            className="mt-7 inline-flex items-center gap-8 border-b border-[var(--border-hairline)]"
          >
            {DEMO_VIDEOS.map((demo, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={demo.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelect(idx)}
                  className={`relative pb-3 text-[15px] font-medium tracking-[-0.01em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {demo.title}
                  {active && (
                    <motion.span
                      layoutId="demo-tab-indicator"
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-x-0 bottom-[-1px] h-[1.5px] bg-[var(--text-primary)]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full-width pure video stage — no window chrome, no backdrop, no clutter */}
        <div className="mt-10 sm:mt-12">
          <div className="relative aspect-video w-full overflow-hidden rounded-[20px] border border-[var(--border-hairline)] bg-white shadow-[0_24px_70px_-28px_rgba(0,0,0,0.16)] dark:border-white/12 dark:shadow-[0_32px_90px_-24px_rgba(0,0,0,0.75)]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDemo.id}
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                className="relative h-full w-full bg-white"
              >
                <video
                  ref={videoRef}
                  src={activeDemo.src}
                  controls={hasStarted}
                  playsInline
                  preload="metadata"
                  aria-label={activeDemo.title}
                  onPlay={() => setHasStarted(true)}
                  className="h-full w-full bg-white object-contain"
                />

                {!hasStarted && (
                  <button
                    type="button"
                    onClick={() => void handleStart()}
                    aria-label={`Play ${activeDemo.title}`}
                    className="group absolute inset-0 flex items-center justify-center bg-black/[0.025] transition-colors duration-150 hover:bg-black/[0.06] cursor-pointer"
                  >
                    <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#0a0a0a] text-white shadow-[0_14px_40px_rgba(0,0,0,0.22)] transition-transform duration-150 group-hover:scale-105 sm:h-[84px] sm:w-[84px]">
                      <Play className="ml-1 h-6 w-6 fill-current sm:h-7 sm:w-7" strokeWidth={1.6} />
                    </span>
                  </button>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Minimal single-line caption bar with prev/next arrows */}
          <div className="mt-5 flex items-center justify-between gap-4">
            <h3 className="text-[18px] font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-[20px]">
              {activeDemo.title}
            </h3>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous demo"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.7} />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next demo"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.7} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
