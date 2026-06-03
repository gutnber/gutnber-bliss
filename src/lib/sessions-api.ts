import { supabase } from "@/integrations/supabase/client";

export interface CourseSession {
  id: string;
  product_id: string;
  starts_at: string;
  duration_minutes: number;
  meet_url: string | null;
  location_note: string | null;
  capacity: number | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CourseRegistration {
  id: string;
  session_id: string;
  name: string;
  email: string;
  phone: string | null;
  user_id: string | null;
  status: string;
  created_at: string;
}

// ============ PUBLIC ============

export async function listUpcomingSessionsForProduct(productId: string): Promise<CourseSession[]> {
  const { data, error } = await supabase
    .from("course_sessions")
    .select("*")
    .eq("product_id", productId)
    .eq("is_published", true)
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as CourseSession[];
}

export async function listAllUpcomingSessions(): Promise<CourseSession[]> {
  const { data, error } = await supabase
    .from("course_sessions")
    .select("*")
    .eq("is_published", true)
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as CourseSession[];
}

// ============ ADMIN ============

export async function listSessionsForProduct(productId: string): Promise<CourseSession[]> {
  const { data, error } = await supabase
    .from("course_sessions")
    .select("*")
    .eq("product_id", productId)
    .order("starts_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as CourseSession[];
}

export async function createSession(productId: string) {
  const now = new Date();
  now.setDate(now.getDate() + 7);
  now.setHours(18, 0, 0, 0);
  const { data, error } = await supabase
    .from("course_sessions")
    .insert({
      product_id: productId,
      starts_at: now.toISOString(),
      duration_minutes: 60,
      location_note: "Vía Google Meet · Recibes el link al registrarte",
      is_published: false,
      sort_order: 999,
    })
    .select()
    .single();
  if (error) throw error;
  return data as CourseSession;
}

export async function updateSession(id: string, patch: Partial<CourseSession>) {
  const { error } = await supabase.from("course_sessions").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deleteSession(id: string) {
  const { error } = await supabase.from("course_sessions").delete().eq("id", id);
  if (error) throw error;
}

export async function listRegistrationsForSession(sessionId: string): Promise<CourseRegistration[]> {
  const { data, error } = await supabase
    .from("course_registrations")
    .select("*")
    .eq("session_id", sessionId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as CourseRegistration[];
}

export async function countRegistrationsForSessions(sessionIds: string[]): Promise<Record<string, number>> {
  if (sessionIds.length === 0) return {};
  const { data, error } = await supabase
    .from("course_registrations")
    .select("session_id")
    .in("session_id", sessionIds)
    .eq("status", "confirmed");
  if (error) throw error;
  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    counts[row.session_id] = (counts[row.session_id] ?? 0) + 1;
  }
  return counts;
}
