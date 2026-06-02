/**
 * Sends the Gutnber-branded activation email via Resend (connector gateway).
 *
 * NOTE: From address defaults to `Gutnber <onboarding@resend.dev>` which is
 * Resend's shared sandbox sender. To send from `@gutnber.com` you must verify
 * the domain in resend.com and set RESEND_FROM_EMAIL (e.g. "Gutnber <hola@gutnber.com>").
 */
const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

export async function sendGutnberActivationEmail(params: {
  to: string;
  actionLink: string;
}) {
  const lovableKey = process.env.LOVABLE_API_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  if (!lovableKey) throw new Error("LOVABLE_API_KEY not configured");
  if (!resendKey) throw new Error("RESEND_API_KEY not configured");

  const from = process.env.RESEND_FROM_EMAIL ?? "Gutnber <onboarding@resend.dev>";
  const subject = "Activa tu cuenta Gutnber";
  const html = renderActivationHtml(params.actionLink);
  const text =
    `Pago confirmado. Activa tu cuenta Gutnber para acceder a tus servicios:\n\n${params.actionLink}\n\nSi no esperabas este correo, ignóralo.`;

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
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend send failed: ${res.status} ${body}`);
  }
  return res.json();
}

function renderActivationHtml(actionLink: string) {
  // Mono brutalist — paper/ink/marker — matches src/styles.css tokens.
  const PAPER = "#f1ede4";
  const CARD = "#f7f4ec";
  const INK = "#1c1a16";
  const MUTED = "#6b6760";
  const MARKER = "#e8722c";
  const BORDER = "#1c1a16";
  const FONT =
    "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>Activa tu cuenta Gutnber</title>
  </head>
  <body style="margin:0;padding:0;background:#ffffff;font-family:${FONT};color:${INK};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;padding:32px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:${PAPER};border:2px solid ${BORDER};border-radius:4px;">
            <tr>
              <td style="padding:28px 32px;border-bottom:2px solid ${BORDER};">
                <div style="font-size:22px;font-weight:700;letter-spacing:0.02em;">
                  <span style="color:${INK};">{</span><span style="color:${MARKER};">gutnber</span><span style="color:${INK};">}</span>
                </div>
                <div style="font-size:11px;color:${MUTED};margin-top:4px;text-transform:uppercase;letter-spacing:0.12em;">
                  Activación de cuenta
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h1 style="font-size:22px;line-height:1.25;margin:0 0 16px;font-weight:700;color:${INK};">
                  Pago confirmado. Activa tu cuenta.
                </h1>
                <p style="font-size:14px;line-height:1.6;margin:0 0 24px;color:${INK};">
                  Gracias por tu compra. Para acceder a tus servicios y al portal de facturación,
                  define una contraseña para tu cuenta Gutnber.
                </p>
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
                  <tr>
                    <td style="background:${INK};border:2px solid ${INK};border-radius:4px;">
                      <a href="${actionLink}" style="display:inline-block;padding:14px 22px;font-family:${FONT};font-size:13px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${PAPER};text-decoration:none;">
                        Activar mi cuenta →
                      </a>
                    </td>
                  </tr>
                </table>
                <p style="font-size:12px;line-height:1.6;margin:0 0 8px;color:${MUTED};">
                  Si el botón no funciona, copia y pega este enlace en tu navegador:
                </p>
                <p style="font-size:11px;line-height:1.5;margin:0 0 24px;word-break:break-all;color:${INK};">
                  <a href="${actionLink}" style="color:${MARKER};text-decoration:underline;">${actionLink}</a>
                </p>
                <div style="background:${CARD};border:1px solid ${BORDER};border-radius:4px;padding:14px 16px;">
                  <p style="font-size:12px;line-height:1.5;margin:0;color:${MUTED};">
                    Este enlace es personal y expira en 24 horas. Si no esperabas este
                    correo, puedes ignorarlo sin riesgo.
                  </p>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px;border-top:2px solid ${BORDER};font-size:11px;color:${MUTED};text-align:center;letter-spacing:0.08em;text-transform:uppercase;">
                Gutnber · gutnber.com
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
