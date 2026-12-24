import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const PORT = Number.parseInt(process.env.PORT ?? '3000', 10) || 3000;
const HOST = '0.0.0.0';
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const WAITLIST_FILE = path.join(DATA_DIR, 'waitlist.json');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

const EMAIL_RE = /^[^\s@<>(),;:"[\]\\]+@[^\s@<>(),;:"[\]\\]+\.[^\s@<>(),;:"[\]\\]{2,}$/;

const ALLOWED_TOOLS = new Set([
  'Codex',
  'Claude Code',
  'Cursor',
  'GitHub Copilot',
  'Antigravity',
  'Gemini CLI',
  'Kiro',
  'LangChain',
  'LangGraph',
  'CrewAI',
  'OpenAI Agents SDK',
  'Microsoft Agent Framework',
  'Google ADK',
  'AutoGen',
  'LlamaIndex',
  'Pydantic AI',
  'Semantic Kernel',
  'Other',
]);

interface WaitlistEntry {
  id: string;
  email: string;
  preferredTool: string;
  company: string | null;
  createdAt: string;
}

const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  if (rateBuckets.size > 5000) {
    for (const [key, list] of rateBuckets.entries()) {
      const fresh = list.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (fresh.length === 0) {
        rateBuckets.delete(key);
      } else {
        rateBuckets.set(key, fresh);
      }
    }
  }
  return false;
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

let writeQueue: Promise<unknown> = Promise.resolve();

function serializeWrite<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

async function readWaitlist(): Promise<WaitlistEntry[]> {
  try {
    const raw = await fs.readFile(WAITLIST_FILE, 'utf8');
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WaitlistEntry[]) : [];
  } catch (err) {
    const code = (err as NodeJS.ErrnoException | null)?.code;
    if (code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

async function writeWaitlistAtomic(entries: WaitlistEntry[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
  const tempPath = `${WAITLIST_FILE}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(entries, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
  await fs.rename(tempPath, WAITLIST_FILE);
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(express.json({ limit: '16kb' }));

  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err) {
      res.status(400).json({ error: 'Invalid request body.' });
      return;
    }
    next(err);
  });

  app.post('/api/waitlist', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Too many requests. Please wait a few minutes before trying again.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : null;
    if (!body) {
      res.status(400).json({ error: 'Invalid submission payload.' });
      return;
    }

    // Silent honeypot for automated submissions
    const honeypot = cleanText(body.website, 200);
    if (honeypot.length > 0) {
      res.status(201).json({
        ok: true,
        message: "You're on the early access waitlist.",
      });
      return;
    }

    const email = cleanText(body.email, 254).toLowerCase();
    if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const preferredTool = cleanText(body.preferredTool, 64);
    if (!preferredTool || !ALLOWED_TOOLS.has(preferredTool)) {
      res.status(400).json({ error: 'Please choose a preferred AI tool from the list.' });
      return;
    }

    const companyRaw = cleanText(body.company, 100);
    const company = companyRaw.length > 0 ? companyRaw : null;

    try {
      const outcome = await serializeWrite(async () => {
        const entries = await readWaitlist();
        const duplicate = entries.some((entry) => entry.email.toLowerCase() === email);
        if (duplicate) {
          return 'duplicate' as const;
        }
        const entry: WaitlistEntry = {
          id: crypto.randomUUID(),
          email,
          preferredTool,
          company,
          createdAt: new Date().toISOString(),
        };
        entries.push(entry);
        await writeWaitlistAtomic(entries);
        return 'created' as const;
      });

      if (outcome === 'duplicate') {
        res.status(409).json({
          error: 'This email is already on the early access waitlist.',
        });
        return;
      }

      res.status(201).json({
        ok: true,
        message: "You're on the early access waitlist. We'll reach out when new workflow capabilities are ready to share.",
      });
    } catch {
      res.status(500).json({
        error: 'Unable to save your request right now. Please try again later.',
      });
    }
  });

  // Never expose waitlist entries publicly or match unknown API routes with HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR, { index: 'index.html', extensions: ['html'] }));

    const SPA_ROUTES = new Set([
      '/',
      '/docs',
      '/integrations',
      '/pricing',
      '/playground',
      '/changelog',
      '/security',
      '/privacy',
      '/terms',
      '/about',
      '/contact',
    ]);

    app.get('*', async (req, res) => {
      const cleanPath = req.path.replace(/\/+$/, '') || '/';
      if (SPA_ROUTES.has(cleanPath)) {
        const routeHtml =
          cleanPath === '/'
            ? path.join(DIST_DIR, 'index.html')
            : path.join(DIST_DIR, cleanPath.slice(1), 'index.html');
        try {
          await fs.access(routeHtml);
          res.sendFile(routeHtml);
          return;
        } catch {
          res.sendFile(path.join(DIST_DIR, 'index.html'));
          return;
        }
      }

      const fallback404 = path.join(DIST_DIR, '404.html');
      try {
        await fs.access(fallback404);
        res.status(404).sendFile(fallback404);
      } catch {
        res.status(404).sendFile(path.join(DIST_DIR, 'index.html'));
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`BrapAI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err instanceof Error ? err.message : err);
  process.exit(1);
});
