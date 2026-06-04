import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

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

export const adminListUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        search: z.string().trim().max(200).optional(),
        page: z.number().int().min(1).max(1000).default(1),
        pageSize: z.number().int().min(1).max(200).default(50),
      })
      .partial()
      .parse(input ?? {}),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);

    const page = data.page ?? 1;
    const pageSize = data.pageSize ?? 50;
    const search = (data.search ?? "").trim().toLowerCase();

    // List users from auth.users (this is paginated by Supabase)
    const { data: usersPage, error: usersErr } = await supabaseAdmin.auth.admin.listUsers({
      page,
      perPage: pageSize,
    });
    if (usersErr) throw new Error(usersErr.message);

    let users = usersPage?.users ?? [];
    if (search) {
      users = users.filter((u) => (u.email ?? "").toLowerCase().includes(search));
    }

    const userIds = users.map((u) => u.id);
    if (userIds.length === 0) return { users: [], total: usersPage?.total ?? 0 };

    const emails = users.map((u) => (u.email ?? "").toLowerCase()).filter(Boolean);

    const [profilesRes, rolesRes, regsRes, interestsRes, subsRes] = await Promise.all([
      supabaseAdmin
        .from("profiles")
        .select("user_id, display_name, avatar_url")
        .in("user_id", userIds),
      supabaseAdmin.from("user_roles").select("user_id, role").in("user_id", userIds),
      supabaseAdmin
        .from("course_registrations")
        .select("email")
        .in("email", emails),
      supabaseAdmin
        .from("course_interests")
        .select("user_id")
        .in("user_id", userIds),
      supabaseAdmin
        .from("customers")
        .select("user_id, id")
        .in("user_id", userIds),
    ]);

    const profileMap = new Map(
      (profilesRes.data ?? []).map((p) => [p.user_id, p]),
    );
    const rolesMap = new Map<string, string[]>();
    for (const r of rolesRes.data ?? []) {
      const arr = rolesMap.get(r.user_id) ?? [];
      arr.push(r.role);
      rolesMap.set(r.user_id, arr);
    }
    const regsCount = new Map<string, number>();
    for (const r of regsRes.data ?? []) {
      const e = (r.email ?? "").toLowerCase();
      regsCount.set(e, (regsCount.get(e) ?? 0) + 1);
    }
    const interestCount = new Map<string, number>();
    for (const r of interestsRes.data ?? []) {
      interestCount.set(r.user_id, (interestCount.get(r.user_id) ?? 0) + 1);
    }
    const customerIds = (subsRes.data ?? []).map((c) => c.id);
    const customerByUser = new Map((subsRes.data ?? []).map((c) => [c.id, c.user_id]));
    const activeSubsByUser = new Map<string, number>();
    if (customerIds.length) {
      const { data: subs } = await supabaseAdmin
        .from("subscriptions")
        .select("customer_id, status")
        .in("customer_id", customerIds);
      for (const s of subs ?? []) {
        if (s.status !== "active" && s.status !== "trialing") continue;
        const uid = customerByUser.get(s.customer_id);
        if (!uid) continue;
        activeSubsByUser.set(uid, (activeSubsByUser.get(uid) ?? 0) + 1);
      }
    }

    return {
      total: usersPage?.total ?? users.length,
      users: users.map((u) => {
        const email = (u.email ?? "").toLowerCase();
        const profile = profileMap.get(u.id);
        return {
          id: u.id,
          email: u.email ?? "",
          createdAt: u.created_at,
          lastSignInAt: u.last_sign_in_at ?? null,
          displayName:
            profile?.display_name ??
            (u.user_metadata?.display_name as string | undefined) ??
            (u.user_metadata?.full_name as string | undefined) ??
            null,
          avatarUrl: profile?.avatar_url ?? null,
          roles: rolesMap.get(u.id) ?? [],
          courseRegistrations: regsCount.get(email) ?? 0,
          courseInterests: interestCount.get(u.id) ?? 0,
          activeSubscriptions: activeSubsByUser.get(u.id) ?? 0,
          provider:
            (u.app_metadata?.provider as string | undefined) ??
            (u.identities?.[0]?.provider as string | undefined) ??
            "email",
        };
      }),
    };
  });
