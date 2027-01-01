import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CookieConsent } from './components/CookieConsent';
import { HomePage } from './pages/HomePage';
import { SITE_ORIGIN } from './data/siteOrigin';

const DocsPage = lazy(() =>
  import('./pages/DocsPage').then((mod) => ({ default: mod.DocsPage }))
);
const IntegrationsPage = lazy(() =>
  import('./pages/IntegrationsPage').then((mod) => ({ default: mod.IntegrationsPage }))
);
const PricingPage = lazy(() =>
  import('./pages/PricingPage').then((mod) => ({ default: mod.PricingPage }))
);
const PlaygroundPage = lazy(() =>
  import('./pages/PlaygroundPage').then((mod) => ({ default: mod.PlaygroundPage }))
);
const ChangelogPage = lazy(() =>
  import('./pages/ChangelogPage').then((mod) => ({ default: mod.ChangelogPage }))
);
const SecurityPage = lazy(() =>
  import('./pages/SecurityPage').then((mod) => ({ default: mod.SecurityPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((mod) => ({ default: mod.PrivacyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((mod) => ({ default: mod.TermsPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((mod) => ({ default: mod.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((mod) => ({ default: mod.ContactPage }))
);
const SupportPage = lazy(() =>
  import('./pages/SupportPage').then((mod) => ({ default: mod.SupportPage }))
);
const InvestorsPage = lazy(() =>
  import('./pages/InvestorsPage').then((mod) => ({ default: mod.InvestorsPage }))
);
const BlogPage = lazy(() =>
  import('./pages/BlogPage').then((mod) => ({ default: mod.BlogPage }))
);
const BlogPostMissingReceiptPage = lazy(() =>
  import('./pages/BlogPostMissingReceiptPage').then((mod) => ({
    default: mod.BlogPostMissingReceiptPage,
  }))
);

const ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'BrapAI — Open-source Python runtime and local MCP gateway',
    description:
      'Give your AI tools a safer way to act. Check tool calls, inspect recovery state, review execution history, and recover interrupted workflows locally with BrapAI v0.2.2.',
  },
  '/docs': {
    title: 'Documentation — BrapAI v0.2.2',
    description:
      'Install BrapAI v0.2.2 from PyPI, inspect interrupted runs with Recovery Inspector, verify MCP setup with brapai check --mcp, and review local history.',
  },
  '/integrations': {
    title: 'Integrations — BrapAI v0.2.2',
    description:
      'Supported AI coding tools, source-hosted Claude Code and Cursor examples, and Python agent frameworks with clear verification tiers.',
  },
  '/pricing': {
    title: 'Pricing — BrapAI Open Source & Early Access',
    description:
      'Essential local protection is free and open source under Apache 2.0. Join the waitlist for future team updates.',
  },
  '/playground': {
    title: 'Playground — BrapAI Browser Simulation',
    description:
      'Try deterministic browser simulations for project inspection, invoice review, recovery, and blocked policy decisions.',
  },
  '/changelog': {
    title: 'Changelog — BrapAI Release History',
    description: 'Public release notes for BrapAI v0.2.2, v0.2.1, v0.2.0, and v0.1.1.',
  },
  '/security': {
    title: 'Security — BrapAI Permissions, Privacy & Limitations',
    description:
      'Local storage model, explicit host consent, secret redaction, and clear runtime boundaries.',
  },
  '/privacy': {
    title: 'Privacy Policy — BrapAI',
    description:
      'How the BrapAI website, browser simulations, waitlist form, and local Python runtime handle information.',
  },
  '/terms': {
    title: 'Terms of Service — BrapAI',
    description: 'Terms governing use of the BrapAI website and Apache 2.0 open-source software.',
  },
  '/about': {
    title: 'About — BrapAI',
    description:
      'Wherever artificial intelligence takes action, BrapAI provides the infrastructure behind it.',
  },
  '/contact': {
    title: 'Contact — BrapAI',
    description:
      'Reach BrapAI via email, Support, GitHub Issues, or the early access waitlist.',
  },
  '/support': {
    title: 'Support — BrapAI v0.2.2',
    description:
      'Get help with BrapAI v0.2.2 installation, brapai check --mcp diagnostics, Recovery Inspector, and privacy requests.',
  },
  '/investors': {
    title: 'Investor Brief — BrapAI',
    description:
      'Private pre-seed investor brief for BrapAI — an open-source Python execution and recovery layer.',
  },
  '/blog': {
    title: 'The Agent Files — BrapAI Blog',
    description:
      'Engineering dispatches on AI agent crash recovery, uncertain writes, MCP policy controls, and reproducible local demos.',
  },
  '/blog/the-missing-receipt': {
    title: 'AI Agent Crash Recovery: The Missing Receipt | BrapAI',
    description:
      "What happens when an AI agent loses the response to its last action? Explore uncertain writes, crash recovery and BrapAI's reproducible Python demo.",
  },
};

function ScrollAndMetaManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      window.scrollTo(0, 0);
    }

    const meta = ROUTE_META[pathname] || ROUTE_META['/'];
    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', meta.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);

    const canonicalHref = `${SITE_ORIGIN}${pathname === '/' ? '/' : pathname}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);

    const ogType = document.querySelector('meta[property="og:type"]');
    if (ogType) {
      ogType.setAttribute(
        'content',
        pathname.startsWith('/blog/') ? 'article' : 'website'
      );
    }

    let robots = document.querySelector('meta[name="robots"]');
    if (pathname === '/investors') {
      if (!robots) {
        robots = document.createElement('meta');
        robots.setAttribute('name', 'robots');
        document.head.appendChild(robots);
      }
      robots.setAttribute('content', 'noindex, nofollow');
    } else if (robots) {
      robots.setAttribute('content', 'index, follow');
    }
  }, [pathname, hash]);

  return null;
}

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[45vh] items-center justify-center bg-[var(--bg-primary)] px-5 text-xs text-[var(--text-secondary)]"
    >
      Loading…
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <BrowserRouter>
          <ScrollAndMetaManager />
          <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
            <Header />
            <main className="flex-1">
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/docs" element={<DocsPage />} />
                  <Route path="/integrations" element={<IntegrationsPage />} />
                  <Route path="/pricing" element={<PricingPage />} />
                  <Route path="/playground" element={<PlaygroundPage />} />
                  <Route path="/changelog" element={<ChangelogPage />} />
                  <Route path="/security" element={<SecurityPage />} />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/support" element={<SupportPage />} />
                  <Route path="/investors" element={<InvestorsPage />} />
                  <Route path="/blog" element={<BlogPage />} />
                  <Route
                    path="/blog/the-missing-receipt"
                    element={<BlogPostMissingReceiptPage />}
                  />

                  {/* Clean redirects for legacy routes */}
                  <Route path="/product" element={<Navigate to="/" replace />} />
                  <Route path="/architecture" element={<Navigate to="/docs" replace />} />
                  <Route path="/developers" element={<Navigate to="/docs" replace />} />
                  <Route path="/benchmarks" element={<Navigate to="/security" replace />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
            <CookieConsent />
          </div>
        </BrowserRouter>
      </ThemeProvider>
    </MotionConfig>
  );
}
