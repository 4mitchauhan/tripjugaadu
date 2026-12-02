import { OtpPurpose } from './types';

export interface SendEmailResult {
  sent: boolean;
  id?: string;
  skipped?: boolean;
  error?: string;
}

const RESEND_API_URL = 'https://api.resend.com/emails';
const DEFAULT_FROM_EMAIL = 'TripJugaadu <onboarding@resend.dev>';
const SIMPLE_EMAIL_RE = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/;
const NAMED_EMAIL_RE = /^[^<>]+<[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+>$/;

function normalizeFromAddress(raw?: string): string {
  if (!raw) return DEFAULT_FROM_EMAIL;
  const cleaned = raw
    .trim()
    .replace(/^["'`]+|["'`]+$/g, '')
    .replace(/[\r\n]+/g, ' ')
    .trim();
  if (!cleaned) return DEFAULT_FROM_EMAIL;
  if (SIMPLE_EMAIL_RE.test(cleaned) || NAMED_EMAIL_RE.test(cleaned)) {
    return cleaned;
  }
  return DEFAULT_FROM_EMAIL;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getEmailCopy(purpose: OtpPurpose, code: string) {
  switch (purpose) {
    case 'login':
      return {
        subject: `Your TripJugaadu sign-in code: ${code}`,
        heading: 'Sign in to TripJugaadu',
        intro: 'Use this 6-digit one-time verification code to finish signing in to your TripJugaadu account.',
      };
    case 'reset':
      return {
        subject: `Reset your TripJugaadu password: ${code}`,
        heading: 'Reset your password',
        intro: 'Use this 6-digit verification code to confirm your password reset request.',
      };
    case 'verify_email':
    case 'signup':
    default:
      return {
        subject: `Verify your TripJugaadu email: ${code}`,
        heading: 'Welcome to TripJugaadu — verify your email',
        intro: 'Enter this 6-digit verification code to confirm your email address and activate booking alerts & vouchers.',
      };
  }
}

export async function sendOtpEmail(params: {
  to: string;
  code: string;
  purpose: OtpPurpose;
  recipientName?: string;
}): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim().replace(/^["'`]+|["'`]+$/g, '');
  if (!apiKey) {
    return {
      sent: false,
      skipped: true,
      error: 'Email delivery is not configured (RESEND_API_KEY missing).',
    };
  }

  const from = normalizeFromAddress(process.env.RESEND_FROM_EMAIL);
  const copy = getEmailCopy(params.purpose, params.code);
  const safeName = params.recipientName?.trim()
    ? escapeHtml(params.recipientName.trim())
    : 'Traveller';
  const safeCode = escapeHtml(params.code);

  const html = `
    <div style="background:#010611;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#F8FAFC;">
      <div style="max-width:480px;margin:0 auto;background:#07142B;border:1px solid rgba(255,255,255,0.12);border-radius:16px;padding:32px;">
        <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#38BDF8;font-weight:700;">TripJugaadu Security</p>
        <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#FFFFFF;">${copy.heading}</h1>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#CBD5E1;">Hi ${safeName},</p>
        <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#CBD5E1;">${copy.intro}</p>
        <div style="margin:0 0 24px;padding:18px 24px;border-radius:12px;background:#010611;border:1px solid rgba(0,174,239,0.35);text-align:center;">
          <span style="font-size:32px;font-weight:800;letter-spacing:0.28em;color:#38BDF8;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">${safeCode}</span>
        </div>
        <p style="margin:0 0 8px;font-size:12px;line-height:1.5;color:#94A3B8;">This code expires in <strong>5 minutes</strong>. Never share it with anyone.</p>
        <p style="margin:0;font-size:12px;line-height:1.5;color:#64748B;">If you didn't request this email, you can safely ignore it.</p>
      </div>
    </div>
  `.trim();

  const text = `${copy.heading}\n\nHi ${params.recipientName?.trim() || 'Traveller'},\n\n${copy.intro}\n\nVerification code: ${params.code}\n\nThis code expires in 5 minutes. If you didn't request this email, you can safely ignore it.`;

  try {
    const response = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [params.to.trim()],
        subject: copy.subject,
        html,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });

    const data = (await response.json().catch(() => null)) as
      | { id?: string; message?: string; name?: string }
      | null;

    if (!response.ok) {
      return {
        sent: false,
        error: data?.message || `Email provider returned status ${response.status}.`,
      };
    }

    return {
      sent: true,
      id: data?.id,
    };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : 'Unable to reach email provider.',
    };
  }
}
