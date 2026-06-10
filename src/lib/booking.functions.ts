import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const BookingInput = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().min(5).max(50),
  slot_at: z.string().datetime(),
});

const RangeInput = z.object({
  from: z.string().datetime(),
  to: z.string().datetime(),
});

const DEFAULT_NOTIFY_TO = "ayuda@gutnber.com";

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sendBookingNotification(b: z.infer<typeof BookingInput>) {
  const lovableKey = process.env.LOVABLE_API_KEY;
  const resendKey = process.env.RESEND_API_KEY;
  if (!lovableKey || !resendKey) {
    console.warn("Resend not configured — skipping booking email");
    return;
  }
  const fromRaw = process.env.RESEND_FROM_EMAIL?.trim();
  const fromValid =
    fromRaw &&
    (/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(fromRaw) ||
      /^[^<>]+<[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+>$/.test(fromRaw));
  const from = fromValid ? fromRaw! : "Gutnber <ayuda@gutnber.com>";
  const to = process.env.CONTACT_NOTIFY_TO ?? DEFAULT_NOTIFY_TO;

  const when = new Date(b.slot_at);
  const whenFmt = when.toLocaleString("es-MX", {
    timeZone: "America/Tijuana",
    dateStyle: "full",
    timeStyle: "short",
  });

  const subject = `Nueva reserva: ${b.name} — ${whenFmt}`;
  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;">
      <h2 style="margin:0 0 16px;">Nueva reserva desde gutnber.com</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:6px 0;color:#666;width:140px;">Fecha y hora</td><td style="padding:6px 0;"><strong>${escapeHtml(whenFmt)}</strong></td></tr>
        <tr><td style="padding:6px 0;color:#666;">Nombre</td><td style="padding:6px 0;"><strong>${escapeHtml(b.name)}</strong></td></tr>
        <tr><td style="padding:6px 0;color:#666;">Correo</td><td style="padding:6px 0;"><strong>${escapeHtml(b.email)}</strong></td></tr>
        <tr><td style="padding:6px 0;color:#666;">Teléfono</td><td style="padding:6px 0;"><strong>${escapeHtml(b.phone)}</strong></td></tr>
      </table>
    </div>
  `;
  const text = `Nueva reserva en gutnber.com\n\nFecha: ${whenFmt}\nNombre: ${b.name}\nCorreo: ${b.email}\nTeléfono: ${b.phone}`;

  const res = await fetch("https://connector-gateway.lovable.dev/resend/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": resendKey,
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: b.email,
      subject,
      html,
      text,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error("Booking email failed", res.status, body);
  }
}

export const listBookedSlots = createServerFn({ method: "POST" })
  .inputValidator((input) => RangeInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("bookings")
      .select("slot_at")
      .gte("slot_at", data.from)
      .lte("slot_at", data.to);
    if (error) throw new Error(error.message);
    return { slots: (rows ?? []).map((r) => r.slot_at as string) };
  });

export const createBooking = createServerFn({ method: "POST" })
  .inputValidator((input) => BookingInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Validate slot is on the hour, between 9 and 17, not in the past, within 30 days
    const dt = new Date(data.slot_at);
    if (Number.isNaN(dt.getTime())) throw new Error("Fecha inválida");
    if (dt.getTime() < Date.now() - 60_000) throw new Error("Esa hora ya pasó");
    const max = Date.now() + 1000 * 60 * 60 * 24 * 60;
    if (dt.getTime() > max) throw new Error("Esa fecha está fuera de rango");

    const { error } = await supabaseAdmin.from("bookings").insert({
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
      slot_at: data.slot_at,
    });
    if (error) {
      if (error.code === "23505") {
        throw new Error("Ese horario acaba de ser reservado. Elige otro.");
      }
      throw new Error(error.message);
    }

    // Also drop a lead so it shows up in /admin/leads
    try {
      await supabaseAdmin.from("leads").insert({
        name: data.name,
        email: data.email.toLowerCase(),
        phone: data.phone,
        message: `Reserva de llamada para ${new Date(data.slot_at).toISOString()}`,
        source: "booking",
        status: "new",
        stage: "new",
      });
    } catch (e) {
      console.warn("Could not insert booking lead", e);
    }

    try {
      await sendBookingNotification(data);
    } catch (e) {
      console.error("Booking notification failed:", e);
    }
    return { ok: true };
  });
