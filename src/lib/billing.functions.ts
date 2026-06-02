import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";
import { getStripe, getSiteUrl } from "./stripe.server";
import { assertAdmin } from "./billing.server";

const BillingPeriodEnum = z.enum(["monthly", "annual", "one_time", "free", "quote"]);

let _publicSupabase: ReturnType<typeof createClient<Database>> | undefined;

function getPublicSupabase() {
  if (_publicSupabase) return _publicSupabase;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    const missing = [
      ...(!url ? ["SUPABASE_URL"] : []),
      ...(!key ? ["SUPABASE_PUBLISHABLE_KEY"] : []),
    ];
    throw new Error(`Falta configuración pública de Supabase: ${missing.join(", ")}`);
  }
  _publicSupabase = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
  });
  return _publicSupabase;
}

/* -------- PUBLIC: Checkout for a variant -------- */

export const createCheckoutSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ variantId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const stripe = getStripe();
    const { userId, claims } = context;
    const email = (claims as { email?: string }).email ?? "";

    const { data: variant, error } = await context.supabase
      .from("product_variants")
      .select("*, products(*)")
      .eq("id", data.variantId)
      .single();
    if (error || !variant) throw new Error("Variante no encontrada");
    const period = BillingPeriodEnum.parse(variant.billing_period);
    if (period === "free" || period === "quote") {
      throw new Error("Este servicio no tiene checkout directo.");
    }
    if (!variant.stripe_price_id && (!variant.price_mxn || variant.price_mxn <= 0)) {
      throw new Error("Este servicio no tiene precio configurado para checkout.");
    }
    const mode: "subscription" | "payment" = period === "one_time" ? "payment" : "subscription";
    const product = variant.products as { title?: string; description?: string | null } | null;
    const lineItem = variant.stripe_price_id
      ? { price: variant.stripe_price_id, quantity: 1 }
      : {
          price_data: {
            currency: "mxn",
            product_data: {
              name: product?.title ?? "Servicio Gutnber",
              description: product?.description ?? undefined,
              metadata: { product_id: variant.product_id },
            },
            unit_amount: (variant.price_mxn ?? 0) * 100,
            recurring:
              period === "monthly"
                ? { interval: "month" as const }
                : period === "annual"
                  ? { interval: "year" as const }
                  : undefined,
          },
          quantity: 1,
        };

    const siteUrl = getSiteUrl();
    const { data: existingCustomer } = await context.supabase
      .from("customers")
      .select("stripe_customer_id")
      .eq("user_id", userId)
      .maybeSingle();

    const session = await stripe.checkout.sessions.create({
      mode,
      ...(existingCustomer?.stripe_customer_id
        ? { customer: existingCustomer.stripe_customer_id }
        : email
          ? { customer_email: email }
          : {}),
      ...(mode === "payment" && !existingCustomer?.stripe_customer_id
        ? { customer_creation: "always" as const }
        : {}),
      line_items: [lineItem],
      success_url: `${siteUrl}/cuenta?status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/precios?status=cancelled`,
      allow_promotion_codes: true,
      metadata: {
        product_id: variant.product_id,
        variant_id: variant.id,
        supabase_user_id: userId,
      },
    });

    return { url: session.url };
  });

/* -------- PUBLIC: Guest checkout (no auth required) -------- */

export const createGuestCheckoutSession = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z
      .object({
        variantId: z.string().uuid(),
        email: z.string().trim().email().max(320),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const stripe = getStripe();
    const supabase = getPublicSupabase();
    const email = data.email.toLowerCase();

    const { data: variant, error } = await supabase
      .from("product_variants")
      .select("*, products(*)")
      .eq("id", data.variantId)
      .single();
    if (error || !variant) throw new Error("Variante no encontrada");

    const period = BillingPeriodEnum.parse(variant.billing_period);
    if (period === "free" || period === "quote") {
      throw new Error("Este servicio no tiene checkout directo.");
    }
    if (!variant.stripe_price_id && (!variant.price_mxn || variant.price_mxn <= 0)) {
      throw new Error("Este servicio no tiene precio configurado para checkout.");
    }

    const mode: "subscription" | "payment" = period === "one_time" ? "payment" : "subscription";
    const product = variant.products as { title?: string; description?: string | null } | null;
    const lineItem = variant.stripe_price_id
      ? { price: variant.stripe_price_id, quantity: 1 }
      : {
          price_data: {
            currency: "mxn",
            product_data: {
              name: product?.title ?? "Servicio Gutnber",
              description: product?.description ?? undefined,
              metadata: { product_id: variant.product_id },
            },
            unit_amount: (variant.price_mxn ?? 0) * 100,
            recurring:
              period === "monthly"
                ? { interval: "month" as const }
                : period === "annual"
                  ? { interval: "year" as const }
                  : undefined,
          },
          quantity: 1,
        };

    const siteUrl = getSiteUrl();
    const session = await stripe.checkout.sessions.create({
      mode,
      customer_email: email,
      ...(mode === "payment" ? { customer_creation: "always" as const } : {}),
      line_items: [lineItem],
      success_url: `${siteUrl}/cuenta?status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/precios?status=cancelled`,
      allow_promotion_codes: true,
      metadata: {
        product_id: variant.product_id,
        variant_id: variant.id,
        guest_email: email,
      },
    });

    return { url: session.url };
  });

/* -------- PUBLIC: open billing portal -------- */

export const createBillingPortalSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const stripe = getStripe();
    const { userId } = context;

    const { data: customer } = await supabaseAdmin
      .from("customers")
      .select("stripe_customer_id")
      .eq("user_id", userId)
      .maybeSingle();
    if (!customer) throw new Error("No tienes una cuenta de pago todavía.");

    const session = await stripe.billingPortal.sessions.create({
      customer: customer.stripe_customer_id,
      return_url: `${getSiteUrl()}/cuenta`,
    });
    return { url: session.url };
  });

/* -------- USER: list own subscriptions -------- */

export const listMySubscriptions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: customer } = await supabase
      .from("customers")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();
    if (!customer) return { subscriptions: [] };
    const { data, error } = await supabase
      .from("subscriptions")
      .select("*, products(title, slug), product_variants(label, price_mxn, billing_period)")
      .eq("customer_id", customer.id)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return { subscriptions: data ?? [] };
  });

/* -------- ADMIN helpers (assertAdmin imported from billing.server) -------- */

export const adminListSubscriptions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(supabaseAdmin, context.userId);
    const { data, error } = await supabaseAdmin
      .from("subscriptions")
      .select(
        "*, customers(email, user_id), products(title), product_variants(label, price_mxn, billing_period)",
      )
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return { subscriptions: data ?? [] };
  });

export const adminCancelSubscription = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        subscriptionId: z.string().uuid(),
        atPeriodEnd: z.boolean().default(true),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(supabaseAdmin, context.userId);
    const stripe = getStripe();
    const { data: sub, error } = await supabaseAdmin
      .from("subscriptions")
      .select("stripe_subscription_id")
      .eq("id", data.subscriptionId)
      .single();
    if (error || !sub) throw new Error("Suscripción no encontrada");

    if (data.atPeriodEnd) {
      await stripe.subscriptions.update(sub.stripe_subscription_id, {
        cancel_at_period_end: true,
      });
    } else {
      await stripe.subscriptions.cancel(sub.stripe_subscription_id);
    }
    return { ok: true };
  });

export const adminUpdateSubscription = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        subscriptionId: z.string().uuid(),
        newVariantId: z.string().uuid(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(supabaseAdmin, context.userId);
    const stripe = getStripe();
    const { data: sub } = await supabaseAdmin
      .from("subscriptions")
      .select("stripe_subscription_id")
      .eq("id", data.subscriptionId)
      .single();
    const { data: variant } = await supabaseAdmin
      .from("product_variants")
      .select("stripe_price_id")
      .eq("id", data.newVariantId)
      .single();
    if (!sub || !variant?.stripe_price_id) throw new Error("Datos faltantes");

    const stripeSub = await stripe.subscriptions.retrieve(sub.stripe_subscription_id);
    await stripe.subscriptions.update(sub.stripe_subscription_id, {
      items: [{ id: stripeSub.items.data[0].id, price: variant.stripe_price_id }],
      proration_behavior: "create_prorations",
    });
    return { ok: true };
  });

export const adminGrantSubscription = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        userEmail: z.string().email(),
        variantId: z.string().uuid(),
        trialDays: z.number().int().min(1).max(365).default(30),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(supabaseAdmin, context.userId);
    const stripe = getStripe();

    const { data: variant } = await supabaseAdmin
      .from("product_variants")
      .select("stripe_price_id, product_id")
      .eq("id", data.variantId)
      .single();
    if (!variant?.stripe_price_id) throw new Error("Variante sin stripe_price_id");

    // Find or create customer by email
    let customerRow = null;
    const { data: existing } = await supabaseAdmin
      .from("customers")
      .select("*")
      .eq("email", data.userEmail)
      .maybeSingle();
    customerRow = existing;

    if (!customerRow) {
      const stripeCustomer = await stripe.customers.create({ email: data.userEmail });
      const { data: created } = await supabaseAdmin
        .from("customers")
        .insert({ email: data.userEmail, stripe_customer_id: stripeCustomer.id })
        .select("*")
        .single();
      customerRow = created;
    }
    if (!customerRow) throw new Error("No se pudo crear cliente");

    await stripe.subscriptions.create({
      customer: customerRow.stripe_customer_id,
      items: [{ price: variant.stripe_price_id }],
      trial_period_days: data.trialDays,
      metadata: { granted_by: context.userId, supabase_product_id: variant.product_id },
    });
    return { ok: true };
  });

/* -------- ADMIN: sync product/variant to Stripe -------- */

export const syncVariantToStripe = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ variantId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(supabaseAdmin, context.userId);
    const stripe = getStripe();

    const { data: variant } = await supabaseAdmin
      .from("product_variants")
      .select("*, products(*)")
      .eq("id", data.variantId)
      .single();
    if (!variant || !variant.products) throw new Error("Variante no encontrada");

    const product = variant.products as {
      id: string;
      title: string;
      description: string | null;
      stripe_product_id: string | null;
    };

    // Ensure product in Stripe
    let stripeProductId = product.stripe_product_id;
    if (!stripeProductId) {
      const sp = await stripe.products.create({
        name: product.title,
        description: product.description ?? undefined,
        metadata: { supabase_product_id: product.id },
      });
      stripeProductId = sp.id;
      await supabaseAdmin
        .from("products")
        .update({ stripe_product_id: stripeProductId })
        .eq("id", product.id);
    }

    if (variant.price_mxn == null) throw new Error("Variante sin precio");

    const period = BillingPeriodEnum.parse(variant.billing_period);
    const recurring =
      period === "monthly"
        ? { interval: "month" as const }
        : period === "annual"
          ? { interval: "year" as const }
          : undefined;

    const sp = await stripe.prices.create({
      product: stripeProductId,
      unit_amount: variant.price_mxn * 100,
      currency: "mxn",
      recurring,
      metadata: { supabase_variant_id: variant.id },
    });

    await supabaseAdmin
      .from("product_variants")
      .update({ stripe_price_id: sp.id })
      .eq("id", variant.id);

    return { stripe_price_id: sp.id, stripe_product_id: stripeProductId };
  });
