import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, Moon, Sun, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useTheme } from '../context/ThemeContext';

const LOGO_SRC = '/assets/aistudio/brapai-logo-v2-hd.png';

const NAV_LINKS = [
  { label: 'Documentation', to: '/docs' },
  { label: 'Integrations', to: '/integrations' },
  { label: 'Blog', to: '/blog' },
  { label: 'Pricing', to: '/pricing' },
];

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Top Preview Announcement Banner */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="w-full border-b border-[var(--border-hairline)] bg-[var(--bg-secondary)]"
      >
        <div className="mx-auto flex h-9 max-w-[1160px] items-center justify-center px-4 sm:px-8">
          <Link
            to="/changelog"
            className="group inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)] whitespace-nowrap"
          >
            <span className="font-mono font-medium text-[var(--text-primary)]">
              v0.2.2 · Developer preview
            </span>
            <span aria-hidden="true" className="hidden text-[var(--border-strong)] sm:inline">
              |
            </span>
            <span className="hidden sm:inline">
              Now on PyPI — pip install brapai==0.2.2
            </span>
            <ArrowRight
              className="h-3 w-3 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
              strokeWidth={1.5}
            />
          </Link>
        </div>
      </motion.div>

      {/* Main Sticky Header with Centered Navigation */}
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-200 ${
          scrolled
            ? 'border-b border-[var(--border-hairline)] bg-[var(--bg-primary)]/90 backdrop-blur-md'
            : 'border-b border-transparent bg-[var(--bg-primary)]/80 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto grid h-16 max-w-[1160px] grid-cols-2 items-center gap-4 px-5 sm:px-8 md:grid-cols-[1fr_auto_1fr]">
          {/* Left: Official Transparent Logo + Wordmark */}
          <div className="flex items-center justify-start">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.025em] text-[var(--text-primary)] whitespace-nowrap shrink-0"
            >
              <img
                src={LOGO_SRC}
                alt="BrapAI logo"
                referrerPolicy="no-referrer"
                className="h-[18px] w-auto sm:h-5 object-contain invert dark:invert-0 select-none"
              />
              <span className="font-brand text-[17px] sm:text-[18px] tracking-[0.04em]">
                BrapAI
              </span>
            </Link>
          </div>

          {/* Center: Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center justify-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-secondary)]/70 p-1"
          >
            {NAV_LINKS.map((link) => {
              const active =
                pathname === link.to || (link.to === '/blog' && pathname.startsWith('/blog/'));
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`relative rounded-full px-3.5 py-1 text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 z-0 rounded-full bg-[var(--bg-primary)] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
            <a
              href="https://github.com/BrapAi/brapai"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full px-3.5 py-1 text-[13px] font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
            >
              GitHub
            </a>
          </nav>

          {/* Right: Theme Toggle + Get started */}
          <div className="hidden md:flex items-center justify-end gap-2.5 shrink-0">
            <motion.button
              type="button"
              onClick={toggleTheme}
              whileTap={{ scale: 0.92 }}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--bg-interactive)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                  <motion.span
                    key="sun"
                    initial={{ opacity: 0, rotate: -30, scale: 0.8 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 30, scale: 0.8 }}
                    transition={{ duration: 0.15 }}
                    className="inline-flex"
                  >
                    <Sun className="h-[15px] w-[15px]" strokeWidth={1.5} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ opacity: 0, rotate: 30, scale: 0.8 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: -30, scale: 0.8 }}
                    transition={{ duration: 0.15 }}
                    className="inline-flex"
                  >
                    <Moon className="h-[15px] w-[15px]" strokeWidth={1.5} />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/docs"
                className="inline-flex h-8 items-center rounded-full bg-[var(--accent-solid)] px-3.5 text-[13px] font-medium text-[var(--accent-contrast)] transition-opacity duration-150 hover:opacity-85 whitespace-nowrap shrink-0"
              >
                Get started
              </Link>
            </motion.div>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center justify-end gap-1.5 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-interactive)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-primary)] hover:bg-[var(--bg-interactive)] cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)] md:hidden"
            >
              <nav
                aria-label="Mobile navigation"
                className="mx-auto flex max-w-[1160px] flex-col gap-1 px-5 py-4"
              >
                {[
                  { label: 'Home', to: '/' },
                  { label: 'Documentation', to: '/docs' },
                  { label: 'Integrations', to: '/integrations' },
                  { label: 'Blog', to: '/blog' },
                  { label: 'Pricing', to: '/pricing' },
                  { label: 'Playground', to: '/playground' },
                  { label: 'Changelog', to: '/changelog' },
                  { label: 'Security', to: '/security' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                      pathname === item.to
                        ? 'bg-[var(--bg-interactive)] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                <a
                  href="https://github.com/BrapAi/brapai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
                >
                  GitHub
                </a>
                <div className="pt-2">
                  <Link
                    to="/docs"
                    className="flex h-10 w-full items-center justify-center rounded-full bg-[var(--accent-solid)] text-sm font-medium text-[var(--accent-contrast)]"
                  >
                    Get started
                  </Link>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
