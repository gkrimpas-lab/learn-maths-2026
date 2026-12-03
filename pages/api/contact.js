import nodemailer from 'nodemailer';

const MAX_FILES = 3;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB ανά εικόνα
const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif'
]);

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 λεπτά
const RATE_LIMIT_MAX_REQUESTS = 5;
const rateLimitStore = new Map();

export const config = {
  api: {
    bodyParser: false
  }
};

function getClientIp(req) {
  const xForwardedFor = req.headers['x-forwarded-for'];
  if (typeof xForwardedFor === 'string' && xForwardedFor.length > 0) {
    return xForwardedFor.split(',')[0].trim();
  }
  const xRealIp = req.headers['x-real-ip'];
  if (typeof xRealIp === 'string' && xRealIp.length > 0) {
    return xRealIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip, now = Date.now()) {
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetAt <= now) {
      rateLimitStore.delete(key);
    }
  }

  const current = rateLimitStore.get(ip);
  if (!current || current.resetAt <= now) {
    const resetAt = now + RATE_LIMIT_WINDOW_MS;
    rateLimitStore.set(ip, { count: 1, resetAt });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  current.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function sanitizeText(value, maxLength = 2000) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const clientIp = getClientIp(req);
  const rateCheck = checkRateLimit(clientIp);
  if (!rateCheck.allowed) {
    res.setHeader('Retry-After', String(rateCheck.retryAfterSec));
    return res.status(429).json({
      ok: false,
      error: 'Too many requests. Please try again later.',
      retryAfter: rateCheck.retryAfterSec
    });
  }

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return res.status(500).json({ ok: false, error: 'Missing SMTP credentials' });
  }

  try {
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers.host || 'localhost:3000';
    const fullUrl = `${protocol}://${host}${req.url}`;

    const webRequest = new Request(fullUrl, {
      method: req.method,
      headers: req.headers,
      body: req,
      duplex: 'half'
    });

    const formData = await webRequest.formData();

    // Honeypot έλεγχος
    const botcheck = sanitizeText(formData.get('botcheck'), 200);
    if (botcheck) {
      return res.status(200).json({ ok: true });
    }

    const name = sanitizeText(formData.get('name'), 120);
    const email = sanitizeText(formData.get('email'), 180);
    const subject = sanitizeText(formData.get('subject'), 200);
    const message = sanitizeText(formData.get('message'), 5000);

    if (!name || !isValidEmail(email) || !subject || !message) {
      return res.status(400).json({ ok: false, error: 'Invalid form fields' });
    }

    const attachments = [];
    let fileCount = 0;

    for (const [key, value] of formData.entries()) {
      if (key.startsWith('screenshot') && value && typeof value === 'object' && 'arrayBuffer' in value) {
        if (value.size === 0) continue;

        fileCount += 1;
        if (fileCount > MAX_FILES) {
          return res.status(400).json({ ok: false, error: 'Too many files' });
        }

        if (!ALLOWED_MIME_TYPES.has(value.type)) {
          return res.status(400).json({ ok: false, error: 'Unsupported image type' });
        }

        if (value.size > MAX_FILE_SIZE_BYTES) {
          return res.status(400).json({ ok: false, error: 'File too large' });
        }

        const buffer = Buffer.from(await value.arrayBuffer());
        attachments.push({
          filename: value.name || `screenshot-${fileCount}.png`,
          content: buffer,
          contentType: value.type
        });
      }
    }

    const smtpPort = Number(process.env.SMTP_PORT || 465);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      },
      ...(process.env.NODE_ENV !== 'production' && {
        tls: {
          rejectUnauthorized: false
        }
      })
    });

    const toAddress = process.env.CONTACT_TO_EMAIL || process.env.SMTP_USER;

    const textBody = [
      `Όνομα: ${name}`,
      `Email: ${email}`,
      `Θέμα: ${subject}`,
      `Συνημμένα screenshots: ${attachments.length}`,
      '',
      'Μήνυμα:',
      message
    ].join('\n');

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px;">
        <h2 style="color: #1d4ed8; margin-bottom: 12px;">Νέο μήνυμα από το LearnMaths.gr</h2>
        <p><strong>Όνομα:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
        <p><strong>Θέμα:</strong> ${escapeHtml(subject)}</p>
        <p><strong>Συνημμένα screenshots:</strong> ${attachments.length}</p>
        <div style="margin-top: 16px; padding: 14px; background: #f8fafc; border-left: 4px solid #2563eb; border-radius: 6px; white-space: pre-wrap;">${escapeHtml(message)}</div>
      </div>
    `;

    await transporter.sendMail({
      from: `"LearnMaths.gr" <${process.env.SMTP_USER}>`,
      to: toAddress,
      replyTo: email,
      subject: `[LearnMaths.gr] ${subject}`,
      text: textBody,
      html: htmlBody,
      attachments
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Failed to send email via SMTP' });
  }
  
}