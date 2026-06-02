import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { getStripe } from "./stripe.server";

export async function ensureCustomer(userId: string, email: string) {
  const stripe = getStripe();
  const { data: existing } = await supabaseAdmin
    .from("customers")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (existing) return existing;

  const customer = await stripe.customers.create({
    email,
    metadata: { supabase_user_id: userId },
  });
  const { data, error } = await supabaseAdmin
    .from("customers")
    .insert({
      user_id: userId,
      email,
      stripe_customer_id: customer.id,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function assertAdmin(
  client: SupabaseClient,
  userId: string,
): Promise<void> {
  const { data, error } = await client
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error || !data) throw new Error("Solo administradores");
}
