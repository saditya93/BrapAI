import React, { useState } from 'react';
import { InteractivePromptPlayground } from '../components/InteractivePromptPlayground';
import { ShowcaseDemoSection } from '../components/ShowcaseDemoSection';
import { EXAMPLE_ORDER, SIMULATION_EXAMPLES, type ExampleId } from '../data/siteData';

export function PlaygroundPage() {
  const [view, setView] = useState<'screen' | 'prompt'>('screen');
  const [seed, setSeed] = useState<{ id: ExampleId; key: number } | null>(null);

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[700px] text-center">
        <div className="text-xs font-medium text-[var(--text-secondary)]">
          Browser simulation · No API key required
        </div>
        <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] leading-[1.08] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
          Explore BrapAI interactively.
        </h1>
        <p className="mt-4 text-[15px] leading-[1.6] text-[var(--text-secondary)]">
          Switch between scenarios to see how actions are inspected, paused for review, recovered
          after interruption or prevented by policy. Nothing here accesses real user files.
        </p>

        {/* Clean segmented view switch */}
        <div className="mt-8 inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-1">
          <button
            type="button"
            onClick={() => setView('screen')}
            className={`rounded-md px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'screen'
                ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Guided screen
          </button>
          <button
            type="button"
            onClick={() => setView('prompt')}
            className={`rounded-md px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              view === 'prompt'
                ? 'bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Prompt sandbox
          </button>
        </div>

        {view === 'prompt' && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {EXAMPLE_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setSeed({ id, key: Date.now() })}
                className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
              >
                {SIMULATION_EXAMPLES[id].chipLabel}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-10">
        {view === 'screen' ? (
          <ShowcaseDemoSection compactHeader initialId="invoice" />
        ) : (
          <InteractivePromptPlayground
            key={seed ? `${seed.id}-${seed.key}` : 'default'}
            mode="full"
            initialExample={seed?.id ?? 'inspect'}
          />
        )}
      </div>

      <div className="mx-auto mt-12 max-w-[700px] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] p-5 text-xs leading-[1.6] text-[var(--text-secondary)]">
        This playground runs entirely inside your browser using deterministic fixtures. It does not
        connect to external models, send messages, modify files or execute real commands.
      </div>
    </div>
  );
}
