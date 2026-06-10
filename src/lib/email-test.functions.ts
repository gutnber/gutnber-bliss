import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const DEFAULT_NOTIFY_TO = "ayuda@gutnber.com";

export const sendContactTestEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({ to: z.string().trim().email().max(320).optional() })
      .partial()
      .parse(input ?? {}),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: role, error: roleErr } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (roleErr) throw new Error(roleErr.message);
    if (!role) throw new Error("No autorizado");

    const lovableKey = process.env.LOVABLE_API_KEY;
    const resendKey = process.env.RESEND_API_KEY;
    if (!lovableKey || !resendKey) {
      return {
        ok: false,
        status: 0,
        error: "Faltan credenciales: LOVABLE_API_KEY o RESEND_API_KEY",
        from: null,
        to: null,
      };
    }

    const fromRaw = process.env.RESEND_FROM_EMAIL?.trim();
    const fromValid =
      fromRaw &&
      (/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(fromRaw) ||
        /^[^<>]+<[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+>$/.test(fromRaw));
    const from = fromValid ? fromRaw! : "Gutnber <ayuda@gutnber.com>";
    const to = (data.to ?? process.env.CONTACT_NOTIFY_TO ?? DEFAULT_NOTIFY_TO).trim();
    const stamp = new Date().toISOString();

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
        subject: `Prueba de correo Gutnber — ${stamp}`,
        html: `<div style="font-family:system-ui,sans-serif;padding:24px;"><h2>Prueba de envío</h2><p>Si recibes este correo, la integración con Resend funciona correctamente.</p><p style="color:#888;font-size:12px;">${stamp}</p></div>`,
        text: `Prueba de envío Gutnber\nSi recibes este correo, la integración con Resend funciona.\n${stamp}`,
      }),
    });

    const body = await res.text().catch(() => "");
    let parsed: unknown = body;
    try {
      parsed = JSON.parse(body);
    } catch {}

    return {
      ok: res.ok,
      status: res.status,
      from,
      to,
      response: parsed,
      error: res.ok ? null : `Resend respondió ${res.status}`,
    };
  });
