import express, { Request, Response, NextFunction } from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Enable trust proxy for accurate client IP resolution behind reverse proxies
app.set('trust proxy', true);

// Standard JSON body parser with strict size limits to prevent body-parser DoS
app.use(express.json({ limit: '25kb' }));

// -----------------------------------------------------------------------------
// Server-Side Admission Form Rate Limiting & Validation
// Rate: Maximum 3 inquiries per 10 minutes per IP address
// -----------------------------------------------------------------------------
const INQUIRY_RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const INQUIRY_MAX_REQUESTS_PER_WINDOW = 3;

interface RateLimitBucket {
  timestamps: number[];
}

const inquiryRateLimitMap = new Map<string, RateLimitBucket>();

// Periodic garbage collection for rate limit memory (runs every 5 minutes)
setInterval(() => {
  const cutoff = Date.now() - INQUIRY_RATE_WINDOW_MS;
  for (const [ip, bucket] of inquiryRateLimitMap.entries()) {
    const validTimestamps = bucket.timestamps.filter((t) => t > cutoff);
    if (validTimestamps.length === 0) {
      inquiryRateLimitMap.delete(ip);
    } else {
      bucket.timestamps = validTimestamps;
    }
  }
}, 5 * 60 * 1000);

export function checkInquiryRateLimit(clientIp: string): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  const cutoff = now - INQUIRY_RATE_WINDOW_MS;

  let bucket = inquiryRateLimitMap.get(clientIp);
  if (!bucket) {
    bucket = { timestamps: [] };
    inquiryRateLimitMap.set(clientIp, bucket);
  }

  // Filter timestamps to current window
  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

  if (bucket.timestamps.length >= INQUIRY_MAX_REQUESTS_PER_WINDOW) {
    const oldest = bucket.timestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + INQUIRY_RATE_WINDOW_MS - now) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  bucket.timestamps.push(now);
  return { allowed: true };
}

// API endpoint for server-side rate verification of admission inquiries
app.post('/api/inquire', (req: Request, res: Response) => {
  const clientIp = (req.ip || req.socket.remoteAddress || 'unknown-client').toString();

  const rateCheck = checkInquiryRateLimit(clientIp);
  if (!rateCheck.allowed) {
    res.setHeader('Retry-After', String(rateCheck.retryAfterSeconds || 60));
    return res.status(429).json({
      error: `Too many admission enquiries from this network. For security reasons, submissions are limited. Please try again in ${rateCheck.retryAfterSeconds} seconds or call our Admissions Desk directly.`,
      retryAfterSeconds: rateCheck.retryAfterSeconds,
    });
  }

  const { studentName, parentName, phone, email, message, applyingForClass } = req.body || {};

  // Strict server-side field validation
  if (!studentName || typeof studentName !== 'string' || studentName.trim().length < 2 || studentName.length > 100) {
    return res.status(400).json({ error: 'Valid student name (2-100 characters) is required.' });
  }

  if (!parentName || typeof parentName !== 'string' || parentName.trim().length < 2 || parentName.length > 100) {
    return res.status(400).json({ error: 'Valid parent/guardian name (2-100 characters) is required.' });
  }

  if (!phone || typeof phone !== 'string') {
    return res.status(400).json({ error: 'Valid contact phone number is required.' });
  }

  const digitsOnly = phone.replace(/[^0-9]/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    return res.status(400).json({ error: 'Contact phone number must contain 10-15 digits.' });
  }

  if (email && (typeof email !== 'string' || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return res.status(400).json({ error: 'Invalid email address provided.' });
  }

  if (message && (typeof message !== 'string' || message.length > 1000)) {
    return res.status(400).json({ error: 'Enquiry message cannot exceed 1000 characters.' });
  }

  return res.status(200).json({
    success: true,
    message: 'Server rate limit and validation passed. Client authorized to persist inquiry.',
    clientIpMasked: clientIp.replace(/(\d+)\.(\d+)\.(\d+)\.(\d+)/, '$1.***.***.$4'),
  });
});

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Crownbridge International School Server',
  });
});

// -----------------------------------------------------------------------------
// Vite Frontend Middleware / Static Serve
// -----------------------------------------------------------------------------
async function bootstrapServer() {
  if (!isProd) {
    // Development mode: Vite middleware
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production mode: Serve built static bundle from dist
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Crownbridge School application server running on http://0.0.0.0:${PORT}`);
  });
}

bootstrapServer().catch((err) => {
  console.error('Failed to start Crownbridge server:', err);
  process.exit(1);
});
