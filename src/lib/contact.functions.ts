import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const ContactInput = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(50).optional().nullable(),
  message: z.string().trim().min(1).max(5000),
  interested_in: z.string().trim().max(100).optional().nullable(),
});

const DEFAULT_NOTIFY_TO = "ayuda@gutnber.com";
const TEST_MODE_FALLBACK_TO = "henrygutierrezbaja@gmail.com";

async function sendNotification(lead: z.infer<typeof ContactInput>) {
  const lovableKey = process.env.LOVABLE_API_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  if (!lovableKey || !resendKey) {
    console.warn("Resend not configured — skipping contact notification email");
    return;
  }
  const from = process.env.RESEND_FROM_EMAIL ?? "Gutnber <onboarding@resend.dev>";
  const to = process.env.CONTACT_NOTIFY_TO ?? DEFAULT_NOTIFY_TO;
  const subject = `Nuevo contacto: ${lead.name}`;
  const rows: Array<[string, string]> = [
    ["Nombre", lead.name],
    ["Correo", lead.email],
    ["Teléfono", lead.phone || "—"],
    ["Interés", lead.interested_in || "—"],
  ];
  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;">
      <h2 style="margin:0 0 16px;">Nuevo mensaje desde gutnber.com</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        ${rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding:6px 0;color:#666;width:120px;">${k}</td><td style="padding:6px 0;"><strong>${escapeHtml(v)}</strong></td></tr>`,
          )
          .join("")}
      </table>
      <h3 style="margin:24px 0 8px;font-size:14px;">Mensaje</h3>
      <div style="white-space:pre-wrap;padding:12px;background:#f6f6f6;border-radius:8px;font-size:14px;">${escapeHtml(
        lead.message,
      )}</div>
    </div>
  `;
  const text = `Nuevo contacto desde gutnber.com\n\n${rows
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n")}\n\nMensaje:\n${lead.message}`;

  const send = async (recipient: string) =>
    fetch("https://connector-gateway.lovable.dev/resend/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": resendKey,
      },
      body: JSON.stringify({
        from,
        to: [recipient],
        reply_to: lead.email,
        subject,
        html,
        text,
      }),
    });

  let res = await send(to);
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error("Contact notification email failed", res.status, body);
    // Resend test-mode: only delivers to the account owner address.
    // Retry with the verified test recipient so the lead is not lost.
    if (res.status === 403 && body.includes("testing emails") && to !== TEST_MODE_FALLBACK_TO) {
      const fallback = await send(TEST_MODE_FALLBACK_TO);
      if (!fallback.ok) {
        console.error(
          "Contact notification fallback also failed",
          fallback.status,
          await fallback.text().catch(() => ""),
        );
      } else {
        console.warn(
          `Resend in test mode — delivered contact lead to ${TEST_MODE_FALLBACK_TO} instead of ${to}. Verify gutnber.com at resend.com/domains and set RESEND_FROM_EMAIL to a verified address (e.g. "Gutnber <ayuda@gutnber.com>").`,
        );
      }
    }
  }
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const submitContactLead = createServerFn({ method: "POST" })
  .inputValidator((input) => ContactInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("leads").insert({
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      message: data.message,
      interested_in: data.interested_in || null,
      source: "contact_form",
      status: "new",
    });
    if (error) throw new Error(error.message);

    try {
      await sendNotification(data);
    } catch (e) {
      console.error("Contact notification failed:", e);
    }
    return { ok: true };
  });
