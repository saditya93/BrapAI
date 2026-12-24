import React, { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

export const COOKIE_CONSENT_KEY = 'brapai-cookie-consent';
const OPEN_EVENT = 'brapai:open-cookie-settings';

export interface CookiePreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
}

export function getStoredCookiePreferences(): CookiePreferences | null {
  try {
    const raw = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (typeof parsed.preferences !== 'boolean' || typeof parsed.analytics !== 'boolean') {
      return null;
    }
    return {
      essential: true,
      preferences: parsed.preferences,
      analytics: parsed.analytics,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function saveCookiePreferences(next: { preferences: boolean; analytics: boolean }): CookiePreferences {
  const payload: CookiePreferences = {
    essential: true,
    preferences: next.preferences,
    analytics: next.analytics,
    updatedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(payload));
    if (!next.preferences) {
      localStorage.removeItem('brapai-intro-seen');
      localStorage.removeItem('brapai-theme');
    }
  } catch {
    // Ignore storage errors in restricted browser contexts
  }

  try {
    const maxAge = 60 * 60 * 24 * 180; // 180 days
    const encoded = encodeURIComponent(
      `essential=1&preferences=${next.preferences ? 1 : 0}&analytics=${next.analytics ? 1 : 0}`
    );
    document.cookie = `brapai_consent=${encoded}; Path=/; Max-Age=${maxAge}; SameSite=Lax`;
  } catch {
    // Ignore cookie write failures
  }

  return payload;
}

export function openCookieSettings(): void {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT));
}

function ToggleRow({
  label,
  description,
  checked,
  disabled = false,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (value: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <label htmlFor={id} className="block text-[13px] font-medium text-[var(--text-primary)]">
          {label}
          {disabled && (
            <span className="ml-2 text-[11px] font-normal text-[var(--text-secondary)]">
              Always active
            </span>
          )}
        </label>
        <p className="mt-1 text-[12px] leading-[1.55] text-[var(--text-secondary)]">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
          checked
            ? 'border-[var(--accent-solid)] bg-[var(--accent-solid)]'
            : 'border-[var(--border-strong)] bg-[var(--bg-secondary)]'
        } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
      >
        <span
          className={`pointer-events-none inline-block h-3.5 w-3.5 rounded-full transition-transform ${
            checked
              ? 'translate-x-[18px] bg-[var(--accent-contrast)]'
              : 'translate-x-[2px] bg-[var(--text-secondary)]'
          }`}
        />
      </button>
    </div>
  );
}

export function CookieConsent() {
  const [bannerOpen, setBannerOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [preferences, setPreferences] = useState(true);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    const existing = getStoredCookiePreferences();
    if (existing) {
      setPreferences(existing.preferences);
      setAnalytics(existing.analytics);
    } else {
      const timer = window.setTimeout(() => setBannerOpen(true), 450);
      return () => window.clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const handleOpen = () => {
      const existing = getStoredCookiePreferences();
      if (existing) {
        setPreferences(existing.preferences);
        setAnalytics(existing.analytics);
      }
      setBannerOpen(false);
      setModalOpen(true);
    };
    window.addEventListener(OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const handleAcceptAll = () => {
    setPreferences(true);
    setAnalytics(true);
    saveCookiePreferences({ preferences: true, analytics: true });
    setBannerOpen(false);
    setModalOpen(false);
  };

  const handleRejectOptional = () => {
    setPreferences(false);
    setAnalytics(false);
    saveCookiePreferences({ preferences: false, analytics: false });
    setBannerOpen(false);
    setModalOpen(false);
  };

  const handleSaveCustom = () => {
    saveCookiePreferences({ preferences, analytics });
    setBannerOpen(false);
    setModalOpen(false);
  };

  return (
    <>
      {/* Subtle Monochrome Cookie Banner */}
      <AnimatePresence>
        {bannerOpen && !modalOpen && (
          <motion.aside
            role="dialog"
            aria-label="Cookie preferences"
            aria-live="polite"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-4 bottom-4 left-4 z-50 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-primary)]/95 p-4 shadow-xl backdrop-blur-md sm:right-auto sm:bottom-6 sm:left-6 sm:w-[400px] sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-[13px] font-medium tracking-[-0.01em] text-[var(--text-primary)]">
                Cookies &amp; browser storage
              </h2>
              <button
                type="button"
                onClick={handleRejectOptional}
                aria-label="Reject optional cookies and dismiss"
                className="-mt-1 -mr-1 inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-interactive)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
            </div>

            <p className="mt-1.5 text-[12px] leading-[1.6] text-[var(--text-secondary)]">
              We use essential storage to remember your choice and keep the site working. Optional
              preferences store your theme and intro state.{' '}
              <Link
                to="/privacy#website-preferences"
                className="text-[var(--text-primary)] underline underline-offset-2 transition-opacity hover:opacity-75"
              >
                Privacy Policy
              </Link>
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
              >
                Customize
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRejectOptional}
                  className="inline-flex h-8 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-secondary)] px-3.5 text-[12px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer whitespace-nowrap"
                >
                  Decline
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="inline-flex h-8 items-center justify-center rounded-full bg-[var(--accent-solid)] px-3.5 text-[12px] font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85 cursor-pointer whitespace-nowrap"
                >
                  Accept all
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Monochrome Preferences Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-settings-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setModalOpen(false)}
              className="absolute inset-0 bg-black/55 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.985 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-[460px] overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-primary)] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-4 sm:px-6">
                <div>
                  <h2
                    id="cookie-settings-title"
                    className="text-[15px] font-medium tracking-[-0.015em] text-[var(--text-primary)]"
                  >
                    Cookie &amp; storage settings
                  </h2>
                  <p className="mt-1 text-[12px] leading-[1.55] text-[var(--text-secondary)]">
                    Manage what this site may store in your browser. Changes apply immediately.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close cookie settings"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-interactive)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>

              <div className="divide-y divide-[var(--border-hairline)] px-5 sm:px-6">
                <ToggleRow
                  label="Essential storage"
                  description="Stores your consent preference so this prompt does not reappear on every page load."
                  checked={true}
                  disabled
                />
                <ToggleRow
                  label="Interface preferences"
                  description="Remembers light or dark theme choice and whether the opening intro has been viewed or skipped."
                  checked={preferences}
                  onChange={setPreferences}
                />
                <ToggleRow
                  label="Analytics"
                  description="Reserved for aggregate site metrics. No third-party analytics or advertising trackers are currently active."
                  checked={analytics}
                  onChange={setAnalytics}
                />
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-secondary)]/45 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <button
                  type="button"
                  onClick={handleRejectOptional}
                  className="inline-flex h-9 items-center justify-center rounded-full px-3 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Decline optional
                </button>

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleSaveCustom}
                    className="inline-flex h-9 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-primary)] px-4 text-[12px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-interactive)] cursor-pointer whitespace-nowrap"
                  >
                    Save preferences
                  </button>
                  <button
                    type="button"
                    onClick={handleAcceptAll}
                    className="inline-flex h-9 items-center justify-center rounded-full bg-[var(--accent-solid)] px-4 text-[12px] font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-85 cursor-pointer whitespace-nowrap"
                  >
                    Accept all
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
