/**
 * Sends a confirmation email after a user registers for a course session.
 * Includes an .ics calendar attachment so the user can add the session to
 * their calendar (Google, Apple, Outlook all support it).
 */
const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

export interface SessionEmailParams {
  to: string;
  attendeeName: string;
  courseTitle: string;
  startsAt: Date;
  durationMinutes: number;
  meetUrl: string | null;
  locationNote: string | null;
}

export async function sendSessionConfirmationEmail(params: SessionEmailParams) {
  const lovableKey = process.env.LOVABLE_API_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  if (!lovableKey) throw new Error("LOVABLE_API_KEY not configured");
  if (!resendKey) throw new Error("RESEND_API_KEY not configured");

  const from = process.env.RESEND_FROM_EMAIL ?? "Gutnber <onboarding@resend.dev>";
  const subject = `Confirmado: ${params.courseTitle}`;
  const html = renderHtml(params);
  const text = renderText(params);
  const ics = buildIcs(params);
  const icsBase64 = Buffer.from(ics, "utf8").toString("base64");

  const res = await fetch(`${GATEWAY_URL}/emails`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": resendKey,
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject,
      html,
      text,
      attachments: [
        {
          filename: "gutnber-sesion.ics",
          content: icsBase64,
          content_type: "text/calendar",
        },
      ],
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend send failed: ${res.status} ${body}`);
  }
  return res.json();
}

function formatDateMX(date: Date) {
  return new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Mexico_City",
  }).format(date);
}

function renderText(p: SessionEmailParams) {
  return [
    `Hola ${p.attendeeName},`,
    "",
    `Tu lugar para "${p.courseTitle}" está confirmado.`,
    "",
    `Fecha: ${formatDateMX(p.startsAt)} (hora CDMX)`,
    `Duración: ${p.durationMinutes} minutos`,
    p.meetUrl ? `Enlace de Google Meet: ${p.meetUrl}` : "Te enviaremos el enlace de Google Meet antes de la sesión.",
    p.locationNote ?? "",
    "",
    "Adjunto este correo trae un evento .ics para que lo agregues a tu calendario.",
    "",
    "— Equipo Gutnber",
  ].filter(Boolean).join("\n");
}

function renderHtml(p: SessionEmailParams) {
  const PAPER = "#f1ede4";
  const CARD = "#f7f4ec";
  const INK = "#1c1a16";
  const MUTED = "#6b6760";
  const MARKER = "#e8722c";
  const FONT = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

  const meetBlock = p.meetUrl
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
        <tr><td style="background:${INK};border:2px solid ${INK};border-radius:4px;">
          <a href="${p.meetUrl}" style="display:inline-block;padding:14px 22px;font-family:${FONT};font-size:13px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${PAPER};text-decoration:none;">
            Entrar a Google Meet →
          </a>
        </td></tr>
      </table>
      <p style="font-size:11px;color:${MUTED};margin:-12px 0 24px;word-break:break-all;">${p.meetUrl}</p>`
    : `<div style="background:${CARD};border:1px solid ${INK};border-radius:4px;padding:14px 16px;margin:0 0 24px;">
        <p style="font-size:12px;line-height:1.5;margin:0;color:${INK};">
          📌 Te enviaremos el enlace de Google Meet por correo antes de la sesión.
        </p>
      </div>`;

  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${p.courseTitle}</title></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:${FONT};color:${INK};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;padding:32px 0;"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:${PAPER};border:2px solid ${INK};border-radius:4px;">
<tr><td style="padding:28px 32px;border-bottom:2px solid ${INK};">
  <div style="font-size:22px;font-weight:700;letter-spacing:0.02em;">
    <span style="color:${INK};">{</span><span style="color:${MARKER};">gutnber</span><span style="color:${INK};">}</span>
  </div>
  <div style="font-size:11px;color:${MUTED};margin-top:4px;text-transform:uppercase;letter-spacing:0.12em;">Confirmación de registro</div>
</td></tr>
<tr><td style="padding:32px;">
  <h1 style="font-size:22px;line-height:1.25;margin:0 0 8px;font-weight:700;">Tu lugar está confirmado</h1>
  <p style="font-size:14px;line-height:1.6;margin:0 0 20px;">Hola <strong>${escapeHtml(p.attendeeName)}</strong>, gracias por registrarte a:</p>
  <div style="background:${CARD};border:1px solid ${INK};border-radius:4px;padding:16px;margin:0 0 20px;">
    <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.1em;color:${MUTED};margin-bottom:6px;">Curso</div>
    <div style="font-size:18px;font-weight:700;line-height:1.3;">${escapeHtml(p.courseTitle)}</div>
    <div style="margin-top:14px;font-size:13px;line-height:1.6;">
      <div><strong>Cuándo:</strong> ${escapeHtml(formatDateMX(p.startsAt))} (CDMX)</div>
      <div><strong>Duración:</strong> ${p.durationMinutes} min</div>
      ${p.locationNote ? `<div><strong>Dónde:</strong> ${escapeHtml(p.locationNote)}</div>` : ""}
    </div>
  </div>
  ${meetBlock}
  <p style="font-size:12px;line-height:1.5;margin:0 0 8px;color:${MUTED};">
    Adjuntamos un archivo <code>.ics</code> para agregarlo a tu calendario con un clic.
  </p>
</td></tr>
<tr><td style="padding:18px 32px;border-top:2px solid ${INK};font-size:11px;color:${MUTED};text-align:center;letter-spacing:0.08em;text-transform:uppercase;">
  Gutnber · gutnber.com
</td></tr>
</table></td></tr></table></body></html>`;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

function pad(n: number) { return n.toString().padStart(2, "0"); }

function toIcsDate(d: Date) {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}

function buildIcs(p: SessionEmailParams) {
  const start = p.startsAt;
  const end = new Date(start.getTime() + p.durationMinutes * 60_000);
  const uid = `${start.getTime()}-${p.to}@gutnber.com`;
  const now = new Date();
  const descParts = [
    p.locationNote ?? "",
    p.meetUrl ? `Google Meet: ${p.meetUrl}` : "El enlace de Google Meet se enviará antes de la sesión.",
  ].filter(Boolean);
  const description = descParts.join("\\n");
  const location = p.meetUrl ?? "Google Meet";

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Gutnber//Cursos//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${toIcsDate(now)}`,
    `DTSTART:${toIcsDate(start)}`,
    `DTEND:${toIcsDate(end)}`,
    `SUMMARY:${escapeIcs(p.courseTitle)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    `LOCATION:${escapeIcs(location)}`,
    ...(p.meetUrl ? [`URL:${p.meetUrl}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function escapeIcs(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}
