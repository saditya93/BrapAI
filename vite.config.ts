import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

import { SITE_ORIGIN } from './src/data/siteOrigin.ts';

const SPA_ROUTES: Array<{
  route: string;
  priority: string;
  title: string;
  description: string;
  noindex?: boolean;
}> = [
  {
    route: '/',
    priority: '1.0',
    title: 'BrapAI — Open-source Python runtime and local MCP gateway',
    description:
      'Give your AI tools a safer way to act. Check actions, review decisions, inspect recovery state, and recover interrupted work locally with BrapAI v0.2.2.',
  },
  {
    route: '/docs',
    priority: '0.9',
    title: 'Documentation — BrapAI v0.2.2',
    description:
      'Install BrapAI v0.2.2 from PyPI, inspect interrupted runs with Recovery Inspector, verify MCP setup with brapai check --mcp, and review local history.',
  },
  {
    route: '/integrations',
    priority: '0.8',
    title: 'Integrations — BrapAI v0.2.2',
    description:
      'Supported AI coding tools, source-hosted Claude Code and Cursor examples, and Python agent frameworks with clear verification tiers.',
  },
  {
    route: '/pricing',
    priority: '0.8',
    title: 'Pricing — BrapAI Open Source & Early Access',
    description:
      'Essential local protection is free and open source under Apache 2.0. Join the waitlist for future team updates.',
  },
  {
    route: '/playground',
    priority: '0.8',
    title: 'Playground — BrapAI Browser Simulation',
    description:
      'Try deterministic browser simulations for project inspection, invoice review, recovery, and blocked policy decisions.',
  },
  {
    route: '/changelog',
    priority: '0.7',
    title: 'Changelog — BrapAI Release History',
    description: 'Public release notes for BrapAI v0.2.2, v0.2.1, v0.2.0, and v0.1.1.',
  },
  {
    route: '/security',
    priority: '0.8',
    title: 'Security — BrapAI Permissions, Privacy & Limitations',
    description:
      'Local storage model, explicit host consent, secret redaction, and clear runtime boundaries.',
  },
  {
    route: '/privacy',
    priority: '0.5',
    title: 'Privacy Policy — BrapAI',
    description:
      'How the BrapAI website, browser simulations, waitlist form, and local Python runtime handle information.',
  },
  {
    route: '/terms',
    priority: '0.5',
    title: 'Terms of Service — BrapAI',
    description: 'Terms governing use of the BrapAI website and Apache 2.0 open-source software.',
  },
  {
    route: '/about',
    priority: '0.6',
    title: 'About — BrapAI',
    description:
      'Wherever artificial intelligence takes action, BrapAI provides the infrastructure behind it.',
  },
  {
    route: '/contact',
    priority: '0.5',
    title: 'Contact — BrapAI',
    description:
      'Reach BrapAI via email, Support, GitHub Issues, or the early access waitlist.',
  },
  {
    route: '/support',
    priority: '0.6',
    title: 'Support — BrapAI v0.2.2',
    description:
      'Get help with BrapAI v0.2.2 installation, brapai check --mcp diagnostics, Recovery Inspector, and privacy requests.',
  },
  {
    route: '/blog',
    priority: '0.8',
    title: 'The Agent Files — BrapAI Blog',
    description:
      'Engineering dispatches on AI agent crash recovery, uncertain writes, MCP policy controls, and reproducible local demos.',
  },
  {
    route: '/blog/the-missing-receipt',
    priority: '0.8',
    title: 'AI Agent Crash Recovery: The Missing Receipt | BrapAI',
    description:
      "What happens when an AI agent loses the response to its last action? Explore uncertain writes, crash recovery and BrapAI's reproducible Python demo.",
  },
  {
    route: '/investors',
    priority: '0.0',
    title: 'Investor Brief — BrapAI',
    description:
      'Private pre-seed investor brief for BrapAI — an open-source Python execution and recovery layer.',
    noindex: true,
  },
];

function injectRouteMeta(
  html: string,
  title: string,
  description: string,
  canonicalUrl: string,
  noindex = false
): string {
  const robotsTag = noindex
    ? `    <meta name="robots" content="noindex, nofollow" />\n`
    : '';
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${description}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${title}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${description}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${title}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${description}" />`
    )
    .replace(
      '</head>',
      `${robotsTag}    <link rel="canonical" href="${canonicalUrl}" />\n  </head>`
    );
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Generates route-level index.html entry points and discovery files,
      // and absolute-URL sitemap.xml / robots.txt so direct requests to /docs,
      // /integrations, /playground, /changelog, and /security return 200 on
      // any static host without relying on server-specific rewrite rules.
      {
        name: 'generate-spa-route-fallbacks-and-sitemap',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const indexHtmlPath = path.join(distDir, 'index.html');
          if (!fs.existsSync(indexHtmlPath)) {
            return;
          }

          const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');
          const siteUrl = SITE_ORIGIN;

          for (const item of SPA_ROUTES) {
            if (item.route === '/') {
              const rootHtml = injectRouteMeta(
                baseHtml,
                item.title,
                item.description,
                `${siteUrl}/`
              );
              fs.writeFileSync(indexHtmlPath, rootHtml, 'utf8');
              continue;
            }
            const routeDir = path.join(distDir, item.route.replace(/^\/+/, ''));
            fs.mkdirSync(routeDir, {recursive: true});
            const routeHtml = injectRouteMeta(
              baseHtml,
              item.title,
              item.description,
              `${siteUrl}${item.route}`,
              item.noindex
            );
            fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml, 'utf8');
          }

          // Vite copies the dedicated, non-SPA public/404.html into dist.

          const sitemapEntries = SPA_ROUTES.filter((item) => !item.noindex).map(
            (item) =>
              `  <url><loc>${siteUrl}${item.route}</loc><priority>${item.priority}</priority></url>`
          ).join('\n');
          const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`;
          fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

          const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
          fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
