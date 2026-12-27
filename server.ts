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

// Server-only private Google Sheet webhook (never prefixed with VITE_, never sent to the browser).
function getSheetWebhookUrl(): string | null {
  const raw = process.env.WAITLIST_SHEET_WEBHOOK_URL?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

async function syncEntryToPrivateSheet(entry: WaitlistEntry, position: number): Promise<void> {
  const webhookUrl = getSheetWebhookUrl();
  if (!webhookUrl) return;

  const secret = process.env.WAITLIST_SHEET_SECRET?.trim() || undefined;
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(secret ? { 'X-Waitlist-Secret': secret } : {}),
      },
      body: JSON.stringify({
        secret,
        id: entry.id,
        email: entry.email,
        role: entry.role,
        position,
        referralCode: entry.referralCode,
        referredBy: entry.referredBy,
        createdAt: entry.createdAt,
      }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Keep signup successful even if optional downstream sheet sync times out.
    // Never log webhook URLs, secrets, or submitted email addresses.
    console.warn('Waitlist sheet sync skipped or timed out.');
  }
}

const EMAIL_RE = /^[^\s@<>(),;:"[\]\\]+@[^\s@<>(),;:"[\]\\]+\.[^\s@<>(),;:"[\]\\]{2,}$/;

const ALLOWED_ROLES = new Set(['Personal', 'Creator', 'Business']);
const REFERRAL_CODE_RE = /^[A-Za-z0-9]{6,12}$/;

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
  role: string;
  preferredTool: string | null;
  company: string | null;
  referralCode: string;
  referredBy: string | null;
  referralCount: number;
  verified: boolean;
  createdAt: string;
}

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

const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 15;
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

function generateReferralCode(existing: Set<string>): string {
  for (let i = 0; i < 10; i++) {
    const code = crypto.randomBytes(5).toString('base64url').replace(/[^A-Za-z0-9]/g, '').slice(0, 8).toUpperCase();
    if (code.length === 8 && !existing.has(code)) {
      return code;
    }
  }
  return crypto.randomBytes(4).toString('hex').toUpperCase();
}

function buildPass(entries: WaitlistEntry[], entry: WaitlistEntry): WaitlistPass {
  const idx = entries.findIndex((item) => item.id === entry.id);
  const basePosition = idx >= 0 ? idx + 1 : entries.length;
  const referralCount = typeof entry.referralCount === 'number' && entry.referralCount > 0 ? entry.referralCount : 0;
  const spotBoost = Math.floor(referralCount / 2) * 50;
  const position = Math.max(1, basePosition - spotBoost);
  const friendsToNextBoost = 2 - (referralCount % 2);

  return {
    position,
    basePosition,
    referralCode: entry.referralCode,
    referralCount,
    friendsToNextBoost,
    role: entry.role || 'Personal',
    verified: Boolean(entry.verified),
    createdAt: entry.createdAt,
  };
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

// INTEGRATION POINT (Database):
// Replace readWaitlist() / writeWaitlistAtomic() with your production database
// (e.g., PostgreSQL, Supabase, Firestore, or DynamoDB) using a UNIQUE constraint
// on lower(email) and referral_code.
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

    const body =
      req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? (req.body as Record<string, unknown>)
        : null;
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

    const roleRaw = cleanText(body.role, 32);
    const preferredToolRaw = cleanText(body.preferredTool, 64);

    let role = 'Personal';
    if (roleRaw) {
      if (!ALLOWED_ROLES.has(roleRaw)) {
        res.status(400).json({ error: 'Please select a valid role.' });
        return;
      }
      role = roleRaw;
    }

    let preferredTool: string | null = null;
    if (preferredToolRaw) {
      if (!ALLOWED_TOOLS.has(preferredToolRaw)) {
        res.status(400).json({ error: 'Please choose a preferred AI tool from the list.' });
        return;
      }
      preferredTool = preferredToolRaw;
    }

    const companyRaw = cleanText(body.company, 100);
    const company = companyRaw.length > 0 ? companyRaw : null;

    const refRaw = cleanText(body.ref, 24).toUpperCase();
    const validRefCandidate = REFERRAL_CODE_RE.test(refRaw) ? refRaw : null;

    try {
      const result = await serializeWrite(async () => {
        const entries = await readWaitlist();
        const existingCodes = new Set(
          entries.map((entry) => entry.referralCode).filter(Boolean)
        );
        const duplicate = entries.some((entry) => entry.email.toLowerCase() === email);
        if (duplicate) {
          return { status: 'duplicate' as const };
        }

        const referralCode = generateReferralCode(existingCodes);
        let referredBy: string | null = null;
        if (validRefCandidate) {
          const referrer = entries.find(
            (item) => item.referralCode?.toUpperCase() === validRefCandidate
          );
          if (referrer && referrer.email.toLowerCase() !== email) {
            referredBy = referrer.referralCode;
            referrer.referralCount = (referrer.referralCount || 0) + 1;
          }
        }

        const entry: WaitlistEntry = {
          id: crypto.randomUUID(),
          email,
          role,
          preferredTool,
          company,
          referralCode,
          referredBy,
          referralCount: 0,
          verified: false,
          createdAt: new Date().toISOString(),
        };
        entries.push(entry);
        await writeWaitlistAtomic(entries);

        // INTEGRATION POINT (Email / OTP / Magic-Link Verification):
        // Send a verification email here using Resend, Postmark, SES, or SMTP:
        //   const token = crypto.randomBytes(24).toString('base64url');
        //   await saveVerificationToken(entry.id, hashToken(token), expiresIn15Min);
        //   await emailClient.send({
        //     to: entry.email,
        //     subject: 'Confirm your BrapAI early access spot',
        //     html: `<a href="${APP_URL}/api/waitlist/verify?token=${token}">Verify email</a>`,
        //   });

        return {
          status: 'created' as const,
          entry,
          pass: buildPass(entries, entry),
        };
      });

      if (result.status === 'duplicate') {
        res.status(409).json({
          error: 'This email is already on the early access waitlist.',
          alreadyJoined: true,
        });
        return;
      }

      // Forward server-side to private Google Sheet webhook if configured via env var.
      // Runs outside the file write lock and never exposes the Sheet URL to the client.
      void syncEntryToPrivateSheet(result.entry, result.pass.position);

      res.status(201).json({
        ok: true,
        message: "You're on the early access waitlist.",
        pass: result.pass,
      });
    } catch {
      res.status(500).json({
        error: 'Unable to save your request right now. Please try again later.',
      });
    }
  });

  // Quick status check for returning visitors (POST avoids putting emails in URLs/logs).
  // INTEGRATION POINT (Production Security):
  // Before exposing additional account fields in production, require a one-time
  // email OTP or magic-link challenge here instead of returning rank directly.
  app.post('/api/waitlist/status', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Too many requests. Please wait a few minutes before trying again.',
      });
      return;
    }

    const body =
      req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? (req.body as Record<string, unknown>)
        : null;
    if (!body) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const honeypot = cleanText(body.website, 200);
    if (honeypot.length > 0) {
      res.status(404).json({ error: 'No waitlist entry found for that email address.' });
      return;
    }

    const email = cleanText(body.email, 254).toLowerCase();
    if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    try {
      const entries = await readWaitlist();
      const entry = entries.find((item) => item.email.toLowerCase() === email);
      if (!entry) {
        res.status(404).json({ error: 'No waitlist entry found for that email address.' });
        return;
      }

      // Ensure legacy entries created before referralCode existed still return a valid pass
      let mutated = false;
      if (!entry.referralCode) {
        const existingCodes = new Set(entries.map((e) => e.referralCode).filter(Boolean));
        entry.referralCode = generateReferralCode(existingCodes);
        entry.referralCount = entry.referralCount || 0;
        entry.role = entry.role || 'Personal';
        mutated = true;
      }
      if (mutated) {
        await serializeWrite(() => writeWaitlistAtomic(entries));
      }

      res.status(200).json({
        ok: true,
        pass: buildPass(entries, entry),
      });
    } catch {
      res.status(500).json({
        error: 'Unable to check your status right now. Please try again later.',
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
      '/support',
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
