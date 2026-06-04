/**
 * Sends a "new session available" email to a user who previously registered
 * interest in a course. Uses Resend via the Lovable connector gateway.
 */
const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

export interface SessionAvailableParams {
  to: string;
  courseTitle: string;
  startsAt: Date;
  durationMinutes: number;
  meetUrl: string | null;
  locationNote: string | null;
  enrollUrl: string;
}

export async function sendSessionAvailableEmail(params: SessionAvailableParams) {
  const lovableKey = process.env.LOVABLE_API_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  if (!lovableKey) throw new Error("LOVABLE_API_KEY not configured");
  if (!resendKey) throw new Error("RESEND_API_KEY not configured");

  const from = process.env.RESEND_FROM_EMAIL ?? "Gutnber <onboarding@resend.dev>";
  const subject = `Ya hay fecha: ${params.courseTitle}`;

  const when = new Intl.DateTimeFormat("es-MX", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit", timeZone: "America/Mexico_City",
  }).format(params.startsAt);

  const text = [
    `¡Hola!`,
    ``,
    `Abrimos fecha para el curso "${params.courseTitle}" — tú nos pediste que te avisáramos.`,
    ``,
    `Cuándo: ${when} (CDMX)`,
    `Duración: ${params.durationMinutes} min`,
    params.meetUrl ? `Google Meet: ${params.meetUrl}` : "",
    params.locationNote ?? "",
    ``,
    `Regístrate aquí: ${params.enrollUrl}`,
    ``,
    `— Equipo Gutnber`,
  ].filter(Boolean).join("\n");

  const html = `<!doctype html><html lang="es"><body style="margin:0;padding:32px 0;background:#ffffff;font-family:ui-monospace,monospace;color:#1c1a16;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
  <table role="presentation" width="560" style="max-width:560px;background:#f1ede4;border:2px solid #1c1a16;border-radius:4px;">
    <tr><td style="padding:28px 32px;border-bottom:2px solid #1c1a16;">
      <div style="font-size:22px;font-weight:700;"><span>{</span><span style="color:#e8722c;">gutnber</span><span>}</span></div>
      <div style="font-size:11px;color:#6b6760;margin-top:4px;text-transform:uppercase;letter-spacing:0.12em;">Nueva fecha disponible</div>
    </td></tr>
    <tr><td style="padding:32px;">
      <h1 style="font-size:22px;margin:0 0 12px;">Abrimos fecha para <em>${escapeHtml(params.courseTitle)}</em></h1>
      <p style="font-size:14px;line-height:1.6;margin:0 0 16px;">Tú nos pediste que te avisáramos — ya hay sesión agendada:</p>
      <div style="background:#f7f4ec;border:1px solid #1c1a16;border-radius:4px;padding:16px;margin:0 0 20px;font-size:13px;line-height:1.6;">
        <div><strong>Cuándo:</strong> ${escapeHtml(when)} (CDMX)</div>
        <div><strong>Duración:</strong> ${params.durationMinutes} min</div>
        ${params.locationNote ? `<div><strong>Dónde:</strong> ${escapeHtml(params.locationNote)}</div>` : ""}
      </div>
      <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#1c1a16;border-radius:4px;">
        <a href="${escapeHtml(params.enrollUrl)}" style="display:inline-block;padding:14px 22px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#f1ede4;text-decoration:none;">Reservar mi lugar →</a>
      </td></tr></table>
    </td></tr>
    <tr><td style="padding:18px 32px;border-top:2px solid #1c1a16;font-size:11px;color:#6b6760;text-align:center;text-transform:uppercase;letter-spacing:0.08em;">Gutnber · gutnber.com</td></tr>
  </table></td></tr></table></body></html>`;

  const res = await fetch(`${GATEWAY_URL}/emails`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": resendKey,
    },
    body: JSON.stringify({ from, to: [params.to], subject, html, text }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend send failed: ${res.status} ${body}`);
  }
  return res.json();
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
