import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Copy, Mail } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CodeBlock } from '../components/CodeBlock';

const SUPPORT_EMAIL = 'adityaaconnecti@gmail.com';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: 'How do I verify my local BrapAI installation?',
    answer:
      'Run brapai check --mcp inside your Python >=3.10 virtual environment. It checks Python version compatibility, local SQLite support, optional MCP dependencies, and API imports without modifying project files. Use --redact-paths or --report diagnostics.json when sharing output.',
  },
  {
    question: 'Does brapai setup modify my editor configuration automatically?',
    answer:
      'No. brapai setup defaults to dry-run preview mode and writes nothing to disk. Project-scoped configuration files are only updated when you explicitly pass --apply after reviewing the preview.',
  },
  {
    question: 'Where is my execution history stored?',
    answer:
      'Execution history stays in the local SQLite database file you configure on your machine. The local runtime does not upload your prompts, tool arguments, or history database to BrapAI servers.',
  },
  {
    question: 'How do I request deletion of my waitlist entry?',
    answer:
      'Email adityaaconnecti@gmail.com from the address you used to join (or reference the date you submitted), and your waitlist record will be removed.',
  },
  {
    question: 'Where should I report a bug or compatibility issue?',
    answer:
      'Open an issue on GitHub with your OS, Python version, BrapAI version (v0.2.2), and redacted brapai check --mcp output. Avoid sharing secrets, tokens, or unredacted local paths.',
  },
];

const QUICK_LINKS = [
  {
    title: 'Documentation',
    description: 'PyPI installation, Python SDK wrappers, CLI reference, and MCP setup.',
    to: '/docs',
    external: false,
    action: 'Open docs',
  },
  {
    title: 'GitHub Issues',
    description: 'Report bugs, compatibility notes, or documentation corrections publicly.',
    to: 'https://github.com/BrapAi/brapai/issues',
    external: true,
    action: 'Open GitHub',
  },
  {
    title: 'Security & scope',
    description: 'Review permission boundaries, local storage notes, and runtime limitations.',
    to: '/security',
    external: false,
    action: 'View security',
  },
  {
    title: 'Privacy & data requests',
    description: 'Read how website storage, waitlist data, and deletion requests are handled.',
    to: '/privacy',
    external: false,
    action: 'Privacy Policy',
  },
];

export function SupportPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="max-w-2xl">
        <div className="text-xs font-medium text-[var(--text-secondary)]">Support</div>
        <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] leading-[1.08] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
          How can we help?
        </h1>
        <p className="mt-4 text-[15px] leading-[1.65] text-[var(--text-secondary)]">
          Get help with BrapAI v0.2.2 (developer preview) installation, brapai check --mcp
          diagnostics, Recovery Inspector, or privacy requests.
        </p>
      </div>

      {/* Primary Email Support Card */}
      <div className="mt-10 flex flex-col gap-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)]/50 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex items-start gap-3.5">
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] text-[var(--text-primary)]">
            <Mail className="h-4 w-4" strokeWidth={1.6} />
          </span>
          <div>
            <h2 className="text-[15px] font-medium text-[var(--text-primary)]">Email support</h2>
            <p className="mt-1 text-[13px] leading-[1.55] text-[var(--text-secondary)]">
              Reach out directly for installation help, general questions, or private data
              deletion requests.
            </p>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="mt-2 inline-block font-mono text-[13px] text-[var(--text-primary)] underline underline-offset-4 transition-opacity hover:opacity-75"
            >
              {SUPPORT_EMAIL}
            </a>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-4 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>Copy email</span>
              </>
            )}
          </button>
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('BrapAI Support')}`}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[var(--accent-solid)] px-4 text-xs font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85 whitespace-nowrap"
          >
            <span>Send email</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </a>
        </div>
      </div>

      {/* Quick Resource Grid */}
      <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--border-hairline)] sm:grid-cols-2">
        {QUICK_LINKS.map((item) => (
          <div
            key={item.title}
            className="flex flex-col justify-between bg-[var(--bg-primary)] p-6 transition-colors hover:bg-[var(--bg-secondary)]/45"
          >
            <div>
              <h2 className="text-[15px] font-medium text-[var(--text-primary)]">{item.title}</h2>
              <p className="mt-1.5 text-[13px] leading-[1.6] text-[var(--text-secondary)]">
                {item.description}
              </p>
            </div>
            <div className="mt-5">
              {item.external ? (
                <a
                  href={item.to}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70"
                >
                  <span>{item.action}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
              ) : (
                <Link
                  to={item.to}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-primary)] transition-opacity hover:opacity-70"
                >
                  <span>{item.action}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Diagnostic Command Helper */}
      <div className="mt-14 grid grid-cols-1 gap-6 border-t border-[var(--border-hairline)] pt-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <h2 className="text-xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
            Sharing diagnostics safely
          </h2>
          <p className="mt-2.5 text-[14px] leading-[1.65] text-[var(--text-secondary)]">
            Before opening an issue or emailing logs, generate a redacted diagnostic report so
            local user paths stay private.
          </p>
        </div>
        <div className="lg:col-span-7">
          <CodeBlock
            code={`brapai check --mcp --redact-paths\nbrapai check --mcp --report diagnostics.json\nbrapai --db agent.db recovery --json`}
            language="bash"
            filename="terminal"
          />
        </div>
      </div>

      {/* Common Questions Accordion */}
      <div className="mt-14 border-t border-[var(--border-hairline)] pt-12">
        <h2 className="text-xl font-medium tracking-[-0.02em] text-[var(--text-primary)]">
          Common questions
        </h2>
        <div className="mt-6 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
          {FAQS.map((faq, idx) => {
            const expanded = openIndex === idx;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenIndex(expanded ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left text-[15px] font-medium text-[var(--text-primary)] transition-opacity hover:opacity-80 cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-200 ${
                      expanded ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.6}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-[68ch] pb-5 text-[14px] leading-[1.65] text-[var(--text-secondary)]">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
