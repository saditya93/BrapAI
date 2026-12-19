import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { DocsPage } from './pages/DocsPage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { ChangelogPage } from './pages/ChangelogPage';
import { SecurityPage } from './pages/SecurityPage';

const ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'BrapAI — Open-source Python runtime and local MCP gateway',
    description:
      'Give your AI tools a safer way to act. Check actions, review decisions, and recover interrupted work locally with BrapAI v0.2.1.',
  },
  '/docs': {
    title: 'Documentation — BrapAI v0.2.1',
    description:
      'Install BrapAI locally, wrap Python functions, preview MCP client setup, and inspect local execution history.',
  },
  '/integrations': {
    title: 'Integrations — BrapAI v0.2.1',
    description:
      'Supported AI coding tools and Python agent frameworks with clear verification tiers.',
  },
  '/playground': {
    title: 'Playground — BrapAI Local Simulation',
    description:
      'Try deterministic BrapAI examples for project inspection, action review, recovery, and blocked policy decisions.',
  },
  '/changelog': {
    title: 'Changelog — BrapAI Release History',
    description: 'Public release notes for BrapAI v0.2.1, v0.2.0, and v0.1.1.',
  },
  '/security': {
    title: 'Security — BrapAI Permissions, Privacy & Limitations',
    description:
      'Local storage model, explicit host consent, secret redaction, and clear runtime boundaries.',
  },
};

function ScrollAndMetaManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const meta = ROUTE_META[pathname] || ROUTE_META['/'];
    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', meta.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <ScrollAndMetaManager />
        <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/docs" element={<DocsPage />} />
              <Route path="/integrations" element={<IntegrationsPage />} />
              <Route path="/playground" element={<PlaygroundPage />} />
              <Route path="/changelog" element={<ChangelogPage />} />
              <Route path="/security" element={<SecurityPage />} />

              {/* Clean redirects for legacy routes */}
              <Route path="/product" element={<Navigate to="/" replace />} />
              <Route path="/architecture" element={<Navigate to="/docs" replace />} />
              <Route path="/developers" element={<Navigate to="/docs" replace />} />
              <Route path="/benchmarks" element={<Navigate to="/security" replace />} />
              <Route path="/about" element={<Navigate to="/security" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}
