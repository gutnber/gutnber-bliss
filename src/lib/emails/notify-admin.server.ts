/**
 * Sends a plain notification email to the admin (CONTACT_NOTIFY_TO) using
 * Resend via the Lovable connector gateway. Best-effort: throws on hard
 * config errors; callers should wrap in try/catch so user flows never fail
 * because admin notifications failed.
 */
const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

export interface AdminNotifyParams {
  subject: string;
  /** Plain text body. Will also be wrapped in a minimal HTML envelope. */
  text: string;
  /** Optional richer HTML override (otherwise text is wrapped in <pre>). */
  html?: string;
}

export async function notifyAdmin(params: AdminNotifyParams) {
  const lovableKey = process.env.LOVABLE_API_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_NOTIFY_TO;
  if (!to) {
    console.warn("[notifyAdmin] CONTACT_NOTIFY_TO not configured — skipping");
    return { skipped: true as const };
  }
  if (!lovableKey || !resendKey) {
    console.warn("[notifyAdmin] missing email credentials — skipping");
    return { skipped: true as const };
  }
  const from = process.env.RESEND_FROM_EMAIL ?? "Gutnber <onboarding@resend.dev>";
  const html =
    params.html ??
    `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5;color:#111;">
       <pre style="white-space:pre-wrap;margin:0;font-family:inherit;font-size:14px;">${escapeHtml(params.text)}</pre>
     </div>`;

  const res = await fetch(`${GATEWAY_URL}/emails`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": resendKey,
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: params.subject,
      html,
      text: params.text,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`notifyAdmin resend failed: ${res.status} ${body}`);
  }
  return { ok: true as const };
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
