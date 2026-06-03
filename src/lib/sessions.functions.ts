import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { sendSessionConfirmationEmail } from "./emails/send-session-confirmation.server";
import { upsertBrevoContact, trackBrevoEvent } from "./brevo.server";

const RegisterSchema = z.object({
  sessionId: z.string().uuid(),
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
});

/* -------- USER: list own course registrations -------- */
export const listMyCourseRegistrations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId, claims } = context;
    const email = ((claims as { email?: string }).email ?? "").toLowerCase();
    const orFilter = email
      ? `user_id.eq.${userId},email.eq.${email}`
      : `user_id.eq.${userId}`;
    const { data, error } = await supabaseAdmin
      .from("course_registrations")
      .select("id, session_id, name, email, status, created_at, course_sessions(id, starts_at, duration_minutes, meet_url, location_note, product_id, products(id, title, slug))")
      .or(orFilter)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return { registrations: data ?? [] };
  });

export const registerForSession = createServerFn({ method: "POST" })
  .inputValidator((input) => RegisterSchema.parse(input))
  .handler(async ({ data }) => {
    // Load session
    const { data: session, error: sessionErr } = await supabaseAdmin
      .from("course_sessions")
      .select("*")
      .eq("id", data.sessionId)
      .single();
    if (sessionErr || !session) throw new Error("Sesión no encontrada");
    if (!session.is_published) throw new Error("Esta sesión no está abierta a registro");

    const { data: product, error: productErr } = await supabaseAdmin
      .from("products")
      .select("title, is_visible")
      .eq("id", session.product_id)
      .single();
    if (productErr || !product) throw new Error("Curso no encontrado");
    if (!product.is_visible) throw new Error("Este curso no está disponible");

    // Capacity check
    if (session.capacity != null) {
      const { count } = await supabaseAdmin
        .from("course_registrations")
        .select("*", { count: "exact", head: true })
        .eq("session_id", session.id)
        .eq("status", "confirmed");
      if ((count ?? 0) >= session.capacity) {
        throw new Error("Esta sesión ya está llena");
      }
    }

    // Insert registration (let DB handle duplicate-friendly behavior — we accept multiple)
    const { error: insertErr } = await supabaseAdmin.from("course_registrations").insert({
      session_id: session.id,
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone && data.phone.trim() ? data.phone.trim() : null,
      status: "confirmed",
    });
    if (insertErr) throw new Error(insertErr.message);

    // Sync to Brevo CRM (don't fail registration on CRM errors)
    try {
      const [firstName, ...rest] = data.name.trim().split(/\s+/);
      const lastName = rest.join(" ");
      const slug = product.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const sessionDateTag = new Date(session.starts_at).toISOString().slice(0, 10);
      await upsertBrevoContact({
        email: data.email,
        firstName,
        lastName: lastName || undefined,
        phone: data.phone && data.phone.trim() ? data.phone.trim() : null,
        tags: [
          "curso-registro",
          `curso:${slug}`,
          `sesion:${sessionDateTag}`,
        ],
        attributes: {
          LAST_COURSE: product.title,
          LAST_SESSION_AT: session.starts_at,
        },
      });
      await trackBrevoEvent({
        email: data.email,
        eventName: "course_registration",
        properties: {
          course_title: product.title,
          session_id: session.id,
          starts_at: session.starts_at,
          meet_url: session.meet_url,
        },
      });
    } catch (e) {
      console.error("brevo sync failed", e);
    }

    // Send email (don't fail the registration if email fails)
    try {
      await sendSessionConfirmationEmail({
        to: data.email,
        attendeeName: data.name,
        courseTitle: product.title,
        startsAt: new Date(session.starts_at),
        durationMinutes: session.duration_minutes,
        meetUrl: session.meet_url,
        locationNote: session.location_note,
      });
    } catch (e) {
      console.error("session confirmation email failed", e);
    }

    return {
      ok: true,
      courseTitle: product.title,
      startsAt: session.starts_at,
    };
  });
