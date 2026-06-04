import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { sendSessionConfirmationEmail } from "./emails/send-session-confirmation.server";
import { notifyAdmin } from "./emails/notify-admin.server";
import { upsertBrevoContact, trackBrevoEvent } from "./brevo.server";

async function tryGetUserIdFromRequest(): Promise<string | null> {
  try {
    const req = getRequest();
    const auth = req?.headers?.get("authorization");
    if (!auth || !auth.startsWith("Bearer ")) return null;
    const token = auth.slice("Bearer ".length).trim();
    if (!token) return null;
    const { data } = await supabaseAdmin.auth.getUser(token);
    return data?.user?.id ?? null;
  } catch {
    return null;
  }
}

import { sendSessionAvailableEmail } from "./emails/send-session-available.server";

const RegisterSchema = z.object({
  sessionId: z.string().uuid(),
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
});

const InterestSchema = z.object({
  productId: z.string().uuid(),
});

/* -------- USER: register interest in a course (no date yet) -------- */
export const registerInterest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => InterestSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { userId, claims } = context;
    const email = ((claims as { email?: string }).email ?? "").toLowerCase();
    if (!email) throw new Error("No email on session");

    const { data: product, error: productErr } = await supabaseAdmin
      .from("products")
      .select("title, is_visible")
      .eq("id", data.productId)
      .single();
    if (productErr || !product) throw new Error("Curso no encontrado");
    if (!product.is_visible) throw new Error("Este curso no está disponible");

    const { error: upsertErr } = await supabaseAdmin
      .from("course_interests")
      .upsert(
        { product_id: data.productId, user_id: userId, email },
        { onConflict: "product_id,user_id", ignoreDuplicates: true },
      );
    if (upsertErr) throw new Error(upsertErr.message);

    // Best-effort CRM sync
    try {
      const slug = product.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      await upsertBrevoContact({
        email,
        tags: ["curso-interes", `curso:${slug}`],
        attributes: { LAST_INTEREST: product.title },
      });
      await trackBrevoEvent({
        email,
        eventName: "course_interest",
        properties: { course_title: product.title, product_id: data.productId },
      });
    } catch (e) {
      console.error("brevo interest sync failed", e);
    }

    // Notify admin
    try {
      await notifyAdmin({
        subject: `Nuevo interés en curso: ${product.title}`,
        text: `Un usuario registró interés en "${product.title}".\n\nEmail: ${email}\nUser ID: ${userId}\nProducto: ${data.productId}`,
      });
    } catch (e) {
      console.error("admin notify (interest) failed", e);
    }

    return { ok: true, courseTitle: product.title };
  });

export const cancelInterest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => InterestSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { error } = await supabaseAdmin
      .from("course_interests")
      .delete()
      .eq("product_id", data.productId)
      .eq("user_id", userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listMyCourseInterests = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;
    const { data: rows, error } = await supabaseAdmin
      .from("course_interests")
      .select("id, product_id, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    const productIds = Array.from(new Set((rows ?? []).map((r) => r.product_id)));
    const { data: products } = productIds.length
      ? await supabaseAdmin.from("products").select("id, title, slug").in("id", productIds)
      : { data: [] as Array<{ id: string; title: string; slug: string }> };
    const pMap = new Map((products ?? []).map((p) => [p.id, p]));
    return {
      interests: (rows ?? []).map((r) => ({
        id: r.id,
        product_id: r.product_id,
        created_at: r.created_at,
        product: pMap.get(r.product_id) ?? null,
      })),
    };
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
    const { data: regs, error } = await supabaseAdmin
      .from("course_registrations")
      .select("id, session_id, name, email, status, created_at")
      .or(orFilter)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    const sessionIds = Array.from(new Set((regs ?? []).map((r) => r.session_id).filter(Boolean)));
    if (sessionIds.length === 0) return { registrations: [] };
    const { data: sessions } = await supabaseAdmin
      .from("course_sessions")
      .select("id, starts_at, duration_minutes, meet_url, location_note, product_id")
      .in("id", sessionIds);
    const productIds = Array.from(new Set((sessions ?? []).map((s) => s.product_id).filter(Boolean)));
    const { data: products } = productIds.length
      ? await supabaseAdmin.from("products").select("id, title, slug").in("id", productIds)
      : { data: [] as Array<{ id: string; title: string; slug: string }> };
    const sessionMap = new Map((sessions ?? []).map((s) => [s.id, s]));
    const productMap = new Map((products ?? []).map((p) => [p.id, p]));
    const registrations = (regs ?? []).map((r) => {
      const s = sessionMap.get(r.session_id);
      return {
        ...r,
        course_sessions: s
          ? { ...s, products: productMap.get(s.product_id) ?? null }
          : null,
      };
    });
    return { registrations };
  });

export const registerForSession = createServerFn({ method: "POST" })
  .inputValidator((input) => RegisterSchema.parse(input))
  .handler(async ({ data }) => {
    const userId = await tryGetUserIdFromRequest();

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
      user_id: userId,
    });
    if (insertErr) throw new Error(insertErr.message);

    // Clean up any existing interest for this product/email — they're now registered
    try {
      await supabaseAdmin
        .from("course_interests")
        .delete()
        .eq("product_id", session.product_id)
        .eq("email", data.email.toLowerCase());
    } catch (e) {
      console.error("interest cleanup failed", e);
    }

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

    // Notify admin
    try {
      await notifyAdmin({
        subject: `Nuevo registro: ${product.title}`,
        text: `Nuevo registro en sesión de curso.\n\nCurso: ${product.title}\nFecha sesión: ${new Date(session.starts_at).toISOString()}\nNombre: ${data.name}\nEmail: ${data.email}\nTeléfono: ${data.phone ?? "(no proporcionado)"}\nSesión ID: ${session.id}`,
      });
    } catch (e) {
      console.error("admin notify (registration) failed", e);
    }

    return {
      ok: true,
      courseTitle: product.title,
      startsAt: session.starts_at,
    };
  });

/* -------- ADMIN: notify interested users about a newly published session -------- */
async function assertAdmin(userId: string) {
  const { data, error } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No autorizado");
}

const NotifySchema = z.object({
  sessionId: z.string().uuid(),
});

export const notifyInterestedForSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => NotifySchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);

    const { data: session, error: sessionErr } = await supabaseAdmin
      .from("course_sessions")
      .select("*")
      .eq("id", data.sessionId)
      .single();
    if (sessionErr || !session) throw new Error("Sesión no encontrada");
    if (!session.is_published) throw new Error("La sesión debe estar publicada antes de notificar");

    const { data: product } = await supabaseAdmin
      .from("products")
      .select("title, slug")
      .eq("id", session.product_id)
      .single();
    if (!product) throw new Error("Curso no encontrado");

    const { data: interests, error: intErr } = await supabaseAdmin
      .from("course_interests")
      .select("id, email, user_id")
      .eq("product_id", session.product_id);
    if (intErr) throw new Error(intErr.message);

    const list = (interests ?? []).filter((i) => !!i.email);
    if (list.length === 0) return { ok: true, notified: 0 };

    const siteUrl = process.env.SITE_URL ?? "https://www.gutnber.com";
    const enrollUrl = `${siteUrl}/cursos?enroll=${session.product_id}`;

    let notified = 0;
    const notifiedIds: string[] = [];
    for (const i of list) {
      try {
        await sendSessionAvailableEmail({
          to: i.email,
          courseTitle: product.title,
          startsAt: new Date(session.starts_at),
          durationMinutes: session.duration_minutes,
          meetUrl: session.meet_url,
          locationNote: session.location_note,
          enrollUrl,
        });
        notified += 1;
        notifiedIds.push(i.id);
      } catch (e) {
        console.error(`[notifyInterested] email failed for ${i.email}`, e);
      }
    }

    // Remove notified interest rows so users don't get pinged again for same product
    if (notifiedIds.length > 0) {
      await supabaseAdmin.from("course_interests").delete().in("id", notifiedIds);
    }

    try {
      await notifyAdmin({
        subject: `Aviso enviado a interesados: ${product.title}`,
        text: `Se notificó a ${notified} usuario(s) sobre la nueva sesión de "${product.title}" (${new Date(session.starts_at).toISOString()}).`,
      });
    } catch (e) {
      console.error("admin notify (interested) failed", e);
    }

    return { ok: true, notified };
  });

