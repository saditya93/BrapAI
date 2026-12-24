import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Check, Copy, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

type WaitlistRole = 'Personal' | 'Creator' | 'Business';
type ViewMode = 'join' | 'status' | 'pass';

interface WaitlistPass {
  position: number;
  basePosition: number;
  referralCode: string;
  referralCount: number;
  friendsToNextBoost: number;
  role: string;
  verified: boolean;
  createdAt: string;
}

const ROLES: { value: WaitlistRole; label: string }[] = [
  { value: 'Personal', label: 'Personal' },
  { value: 'Creator', label: 'Creator' },
  { value: 'Business', label: 'Business' },
];

const EMAIL_RE = /^[^\s@<>(),;:"[\]\\]+@[^\s@<>(),;:"[\]\\]+\.[^\s@<>(),;:"[\]\\]{2,}$/;
const COOLDOWN_MS = 12_000;
const COOLDOWN_STORAGE_KEY = 'brapai-waitlist-cooldown-until';

// Common email domain typo map for instant 1-tap suggestion hints
const DOMAIN_TYPO_MAP: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gnail.com': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yhoo.com': 'yahoo.com',
  'yahoo.co': 'yahoo.com',
  'hotmial.com': 'hotmail.com',
  'hotmal.com': 'hotmail.com',
  'hotmai.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outllok.com': 'outlook.com',
  'outlook.co': 'outlook.com',
  'iclod.com': 'icloud.com',
  'icoud.com': 'icloud.com',
  'icloud.co': 'icloud.com',
  'protonmial.com': 'protonmail.com',
};

function sanitizeEmailInput(raw: string): string {
  return raw.replace(/[\u0000-\u001F\u007F\s]+/g, '').toLowerCase().slice(0, 254);
}

function getEmailTypoSuggestion(email: string): string | null {
  const clean = sanitizeEmailInput(email);
  const atIndex = clean.indexOf('@');
  if (atIndex <= 0 || atIndex === clean.length - 1) return null;
  const local = clean.slice(0, atIndex);
  const domain = clean.slice(atIndex + 1);
  const fixed = DOMAIN_TYPO_MAP[domain];
  return fixed ? `${local}@${fixed}` : null;
}

function readCooldownRemainingSec(): number {
  try {
    const until = Number(localStorage.getItem(COOLDOWN_STORAGE_KEY) || '0');
    if (!Number.isFinite(until) || until <= Date.now()) return 0;
    return Math.ceil((until - Date.now()) / 1000);
  } catch {
    return 0;
  }
}

function setCooldownTimestamp(): void {
  try {
    localStorage.setItem(COOLDOWN_STORAGE_KEY, String(Date.now() + COOLDOWN_MS));
  } catch {
    // Ignore restricted storage errors
  }
}

export function WaitlistSection() {
  const emailId = useId();
  const honeypotId = useId();
  const location = useLocation();
  const sectionRef = useRef<HTMLElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);

  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const incomingRef = useMemo(() => {
    const candidate = (searchParams.get('ref') || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 12);
    return candidate.length >= 6 ? candidate.toUpperCase() : '';
  }, [searchParams]);

  const shouldFocusSection =
    location.hash === '#early-access' ||
    searchParams.get('waitlist') === 'open' ||
    Boolean((location.state as { openWaitlist?: boolean } | null)?.openWaitlist);

  const [mode, setMode] = useState<ViewMode>('join');
  const [role, setRole] = useState<WaitlistRole>('Personal');
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [website, setWebsite] = useState(''); // Invisible bot honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [alreadyJoinedHint, setAlreadyJoinedHint] = useState(false);
  const [pass, setPass] = useState<WaitlistPass | null>(null);
  const [copied, setCopied] = useState(false);
  const [cooldownSec, setCooldownSec] = useState<number>(() => readCooldownRemainingSec());

  const normalizedEmail = sanitizeEmailInput(email);
  const isEmailValid = normalizedEmail.length > 0 && EMAIL_RE.test(normalizedEmail);
  const typoSuggestion = useMemo(() => getEmailTypoSuggestion(email), [email]);

  const inviteLink = useMemo(() => {
    if (!pass?.referralCode || typeof window === 'undefined') return '';
    return `${window.location.origin}/?ref=${encodeURIComponent(pass.referralCode)}#early-access`;
  }, [pass]);

  // Smooth scroll & focus when navigated from /pricing, /contact, or /#early-access
  useEffect(() => {
    if (!shouldFocusSection) return;
    const timer = window.setTimeout(() => {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (mode !== 'pass') {
        emailInputRef.current?.focus({ preventScroll: true });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [shouldFocusSection, location.key, mode]);

  // Tick down client-side cooldown timer after a request
  useEffect(() => {
    if (cooldownSec <= 0) return;
    const interval = window.setInterval(() => {
      setCooldownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [cooldownSec]);

  const startCooldown = () => {
    setCooldownTimestamp();
    setCooldownSec(Math.ceil(COOLDOWN_MS / 1000));
  };

  const handleSubmitJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError(null);
    setAlreadyJoinedHint(false);

    if (cooldownSec > 0) {
      setError(`Please wait ${cooldownSec}s before submitting again.`);
      return;
    }

    if (!isEmailValid) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      // INTEGRATION POINT (Frontend -> Backend API):
      // Replace '/api/waitlist' with your production endpoint (e.g. Supabase Edge Function,
      // Firebase Callable, or Next/Express route) supporting email OTP / magic-link verification.
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: normalizedEmail,
          role,
          ref: incomingRef || undefined,
          website,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        alreadyJoined?: boolean;
        pass?: WaitlistPass;
      };

      if (!res.ok) {
        if (res.status === 409 || data.alreadyJoined) {
          setAlreadyJoinedHint(true);
        }
        setError(data.error || 'Unable to join right now. Please try again.');
        if (res.status === 429) {
          startCooldown();
        }
        return;
      }

      startCooldown();
      if (data.pass) {
        setPass(data.pass);
      } else {
        setPass({
          position: 1,
          basePosition: 1,
          referralCode: '',
          referralCount: 0,
          friendsToNextBoost: 2,
          role,
          verified: false,
          createdAt: new Date().toISOString(),
        });
      }
      setMode('pass');
      setWebsite('');
    } catch {
      setError('Network error. Please try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setError(null);
    setAlreadyJoinedHint(false);

    if (cooldownSec > 0) {
      setError(`Please wait ${cooldownSec}s before checking again.`);
      return;
    }

    if (!isEmailValid) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      // INTEGRATION POINT (Status Lookup / Magic-Link Verification):
      // In production, trigger an email OTP or magic link here instead of returning
      // queue details immediately to unauthenticated callers.
      const res = await fetch('/api/waitlist/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: normalizedEmail,
          website,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        pass?: WaitlistPass;
      };

      if (!res.ok || !data.pass) {
        setError(data.error || 'No waitlist entry found for that email address.');
        if (res.status === 429) {
          startCooldown();
        }
        return;
      }

      startCooldown();
      setPass(data.pass);
      setMode('pass');
    } catch {
      setError('Network error. Please try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyInvite = async () => {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const switchMode = (next: ViewMode) => {
    setMode(next);
    setError(null);
    setAlreadyJoinedHint(false);
    setCopied(false);
    if (next !== 'pass') {
      window.setTimeout(() => {
        emailInputRef.current?.focus({ preventScroll: true });
      }, 60);
    }
  };

  const showInlineInvalid = touched && email.trim().length > 0 && !isEmailValid;

  return (
    <section
      ref={sectionRef}
      id="early-access"
      aria-labelledby="early-access-heading"
      className="scroll-mt-16 border-t border-[var(--border-hairline)] bg-[var(--bg-secondary)]/35"
    >
      <div className="mx-auto max-w-[1160px] px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[540px]">
          <div className="text-center">
            <h2
              id="early-access-heading"
              className="text-[clamp(1.65rem,2.8vw,2.2rem)] leading-[1.12] font-medium tracking-[-0.03em] text-[var(--text-primary)]"
            >
              Built for what comes next.
            </h2>
            <p className="mx-auto mt-2.5 max-w-[44ch] text-[14px] leading-[1.6] text-[var(--text-secondary)] sm:text-[15px]">
              We&apos;re exploring new ways for teams to understand, manage and coordinate
              AI-powered workflows.
            </p>
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] shadow-[0_12px_40px_-24px_rgba(0,0,0,0.45)]">
            <AnimatePresence mode="wait" initial={false}>
              {mode === 'pass' && pass ? (
                <motion.div
                  key="vip-pass"
                  initial={{ opacity: 0, y: 10, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.99 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  role="status"
                  aria-live="polite"
                  className="p-6 sm:p-7"
                >
                  {/* Pass Header */}
                  <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent-solid)] text-[var(--accent-contrast)]">
                          <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                        </span>
                        <span>VIP Access Pass</span>
                        <span aria-hidden="true">·</span>
                        <span>{pass.role}</span>
                      </div>
                      <div className="mt-2 font-mono text-[clamp(2.2rem,5vw,2.75rem)] leading-none font-medium tracking-[-0.04em] text-[var(--text-primary)] tabular-nums">
                        #{pass.position}
                      </div>
                      <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                        {pass.referralCount > 0
                          ? `${pass.referralCount} friend${pass.referralCount === 1 ? '' : 's'} joined via your link`
                          : 'Your spot in the early access queue'}
                      </p>
                    </div>

                    <div className="text-right font-mono text-[11px] text-[var(--text-secondary)]">
                      <div>BrapAI</div>
                      <div className="mt-0.5 text-[var(--text-primary)]">
                        {pass.referralCode || 'EARLY'}
                      </div>
                    </div>
                  </div>

                  {/* Viral Loop Copy Invite Link */}
                  {inviteLink && (
                    <div className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)]/65 p-4">
                      <div className="text-[13px] font-medium text-[var(--text-primary)]">
                        Share with 2 friends to jump 50 spots
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {pass.friendsToNextBoost === 2
                          ? 'Invite 2 more friends to unlock your next +50 jump.'
                          : '1 more friend needed to unlock your next +50 jump.'}
                      </p>

                      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          readOnly
                          value={inviteLink}
                          aria-label="Personal invite link"
                          onFocus={(e) => e.currentTarget.select()}
                          className="h-9 min-w-0 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 font-mono text-[11px] text-[var(--text-secondary)] focus:border-[var(--border-strong)] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleCopyInvite}
                          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-solid)] px-4 text-xs font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85 cursor-pointer whitespace-nowrap"
                        >
                          {copied ? (
                            <>
                              <Check className="h-3.5 w-3.5" strokeWidth={2} />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" strokeWidth={1.7} />
                              <span>Copy Invite Link</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
                    <button
                      type="button"
                      onClick={() => switchMode('status')}
                      className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <Search className="h-3 w-3" strokeWidth={1.7} />
                      <span>Check another email</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEmail('');
                        setTouched(false);
                        switchMode('join');
                      }}
                      className="transition-colors hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key={mode}
                  onSubmit={mode === 'join' ? handleSubmitJoin : handleCheckStatus}
                  noValidate
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="p-5 sm:p-6"
                >
                  {/* Invisible bot honeypot field */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden"
                  >
                    <label htmlFor={honeypotId}>Website</label>
                    <input
                      id={honeypotId}
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  {/* 1-Tap Role / Goal Selector (Join mode) */}
                  {mode === 'join' ? (
                    <div className="mb-4">
                      <span className="block text-[11px] font-medium text-[var(--text-secondary)]">
                        How do you plan to use BrapAI?
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Select your role"
                        className="mt-2 grid grid-cols-3 gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-secondary)]/80 p-1"
                      >
                        {ROLES.map((item) => {
                          const active = role === item.value;
                          return (
                            <button
                              key={item.value}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setRole(item.value)}
                              className={`relative h-8 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'text-[var(--text-primary)]'
                                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="waitlist-role-active"
                                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                                  className="absolute inset-0 z-0 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] shadow-sm"
                                />
                              )}
                              <span className="relative z-10">{item.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="mb-4">
                      <div className="text-[13px] font-medium text-[var(--text-primary)]">
                        Check your waitlist rank
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Enter the email you joined with to view your current spot and invite link.
                      </p>
                    </div>
                  )}

                  {/* Single Smart Email Input + Primary CTA */}
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <div className="relative min-w-0 flex-1">
                      <label htmlFor={emailId} className="sr-only">
                        Email address
                      </label>
                      <input
                        ref={emailInputRef}
                        id={emailId}
                        type="email"
                        required
                        autoComplete="email"
                        maxLength={254}
                        value={email}
                        aria-invalid={showInlineInvalid}
                        onBlur={() => setTouched(true)}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError(null);
                          if (alreadyJoinedHint) setAlreadyJoinedHint(false);
                        }}
                        placeholder="you@domain.com"
                        className={`h-10 w-full rounded-full border bg-[var(--bg-secondary)] px-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 transition-colors focus:outline-none ${
                          showInlineInvalid
                            ? 'border-red-500/70 focus:border-red-500'
                            : 'border-[var(--border-hairline)] focus:border-[var(--border-strong)]'
                        }`}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || cooldownSec > 0}
                      className="group inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[var(--accent-solid)] px-5 text-[13px] font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer whitespace-nowrap"
                    >
                      {submitting ? (
                        <span>{mode === 'join' ? 'Joining…' : 'Checking…'}</span>
                      ) : cooldownSec > 0 ? (
                        <span className="tabular-nums">Wait {cooldownSec}s</span>
                      ) : mode === 'join' ? (
                        <>
                          <span>Join the waitlist</span>
                          <ArrowRight
                            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                            strokeWidth={1.7}
                          />
                        </>
                      ) : (
                        <span>View rank</span>
                      )}
                    </button>
                  </div>

                  {/* Typo-Checking Hint (1-tap fix) */}
                  <AnimatePresence initial={false}>
                    {typoSuggestion && (
                      <motion.div
                        initial={{ opacity: 0, y: -2 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -2 }}
                        transition={{ duration: 0.14 }}
                        className="mt-2.5 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]"
                      >
                        <span>Did you mean</span>
                        <button
                          type="button"
                          onClick={() => {
                            setEmail(typoSuggestion);
                            setError(null);
                          }}
                          className="font-medium text-[var(--text-primary)] underline underline-offset-2 transition-opacity hover:opacity-75 cursor-pointer"
                        >
                          {typoSuggestion}
                        </button>
                        <span>?</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Inline validation / API feedback */}
                  {(error || showInlineInvalid) && (
                    <div role="alert" className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                      <span className="font-medium text-red-500 dark:text-red-400">
                        {error || 'Enter a valid email address.'}
                      </span>
                      {alreadyJoinedHint && (
                        <button
                          type="button"
                          onClick={() => switchMode('status')}
                          className="font-medium text-[var(--text-primary)] underline underline-offset-2 transition-opacity hover:opacity-75 cursor-pointer"
                        >
                          Check your status
                        </button>
                      )}
                    </div>
                  )}

                  {/* Referral applied indicator */}
                  {mode === 'join' && incomingRef && (
                    <div className="mt-3 text-[11px] text-[var(--text-secondary)]">
                      Invite code <span className="font-mono text-[var(--text-primary)]">{incomingRef}</span> applied.
                    </div>
                  )}

                  {/* Bottom Toggle + Privacy Link */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3.5 text-[11px] text-[var(--text-secondary)]">
                    <button
                      type="button"
                      onClick={() => switchMode(mode === 'join' ? 'status' : 'join')}
                      className="font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {mode === 'join'
                        ? 'Already joined? Check your status'
                        : 'Back to waitlist signup'}
                    </button>

                    <Link
                      to="/privacy#waitlist-data"
                      className="underline underline-offset-2 transition-colors hover:text-[var(--text-primary)]"
                    >
                      Privacy Policy
                    </Link>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
