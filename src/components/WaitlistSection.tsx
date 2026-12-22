import React, { useId, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CLIENT_INTEGRATIONS } from '../data/siteData';

const TOOL_OPTIONS = [...CLIENT_INTEGRATIONS.map((item) => item.name), 'Other'];
const EMAIL_RE = /^[^\s@<>(),;:"[\]\\]+@[^\s@<>(),;:"[\]\\]+\.[^\s@<>(),;:"[\]\\]{2,}$/;

export function WaitlistSection() {
  const emailId = useId();
  const toolId = useId();
  const companyId = useId();
  const websiteId = useId();

  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [preferredTool, setPreferredTool] = useState('Codex');
  const [company, setCompany] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !EMAIL_RE.test(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: normalizedEmail,
          preferredTool,
          company: company.trim(),
          website,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || 'Unable to save your request right now. Please try again.');
        return;
      }

      setConfirmation(
        data.message ||
          "You're on the early access waitlist. We'll reach out when updates are ready."
      );
      setEmail('');
      setCompany('');
      setWebsite('');
    } catch {
      setError('Network error. Please try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="early-access"
      aria-labelledby="early-access-heading"
      className="border-t border-[var(--border-hairline)] bg-[var(--bg-secondary)]/35"
    >
      <div className="mx-auto max-w-[1160px] px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[680px]">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="early-access-heading"
                className="text-[clamp(1.5rem,2.6vw,2rem)] leading-[1.15] font-medium tracking-[-0.025em] text-[var(--text-primary)]"
              >
                Built for what comes next.
              </h2>
              <p className="mt-2.5 max-w-[48ch] text-[14px] leading-[1.6] text-[var(--text-secondary)] sm:text-[15px]">
                We&apos;re exploring new ways for teams to understand, manage and coordinate
                AI-powered workflows.
              </p>
            </div>

            {!open && !confirmation && (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="group inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-primary)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-solid)] hover:border-[var(--accent-solid)] hover:text-[var(--accent-contrast)] whitespace-nowrap cursor-pointer"
              >
                <span>Join the waitlist</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={1.6}
                />
              </button>
            )}
          </div>

          <AnimatePresence initial={false}>
            {(open || confirmation) && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8"
              >
                {confirmation ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-start gap-3 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-5"
                  >
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-solid)] text-[var(--accent-contrast)]">
                      <Check className="h-3 w-3" strokeWidth={2.2} />
                    </span>
                    <div className="text-sm">
                      <div className="font-medium text-[var(--text-primary)]">
                        Request received
                      </div>
                      <p className="mt-1 text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                        {confirmation}
                      </p>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-5 sm:p-6"
                  >
                    {/* Silent honeypot field */}
                    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                      <label htmlFor={websiteId}>Website</label>
                      <input
                        id={websiteId}
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor={emailId}
                          className="block text-xs font-medium text-[var(--text-secondary)]"
                        >
                          Email address <span className="text-[var(--text-primary)]">*</span>
                        </label>
                        <input
                          id={emailId}
                          type="email"
                          required
                          autoComplete="email"
                          maxLength={254}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@company.com"
                          className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 transition-colors focus:border-[var(--border-strong)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={toolId}
                          className="block text-xs font-medium text-[var(--text-secondary)]"
                        >
                          Preferred AI tool <span className="text-[var(--text-primary)]">*</span>
                        </label>
                        <select
                          id={toolId}
                          value={preferredTool}
                          onChange={(e) => setPreferredTool(e.target.value)}
                          className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-3 text-sm text-[var(--text-primary)] transition-colors focus:border-[var(--border-strong)] focus:outline-none"
                        >
                          {TOOL_OPTIONS.map((tool) => (
                            <option key={tool} value={tool}>
                              {tool}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={companyId}
                          className="block text-xs font-medium text-[var(--text-secondary)]"
                        >
                          Company name <span className="font-normal opacity-75">(optional)</span>
                        </label>
                        <input
                          id={companyId}
                          type="text"
                          autoComplete="organization"
                          maxLength={100}
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          placeholder="Optional"
                          className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 transition-colors focus:border-[var(--border-strong)] focus:outline-none"
                        />
                      </div>
                    </div>

                    {error && (
                      <p
                        role="alert"
                        className="mt-4 text-xs font-medium text-red-500 dark:text-red-400"
                      >
                        {error}
                      </p>
                    )}

                    <div className="mt-5 flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[11px] leading-[1.5] text-[var(--text-secondary)]">
                        Stored privately on the server with duplicate checks. Used only for early
                        access updates.
                      </p>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-solid)] px-5 text-xs font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                      >
                        {submitting ? 'Submitting…' : 'Join the waitlist'}
                      </button>
                    </div>
                  </form>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
