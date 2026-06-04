import { createFileRoute } from "@tanstack/react-router";
import Stripe from "stripe";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { getStripe } from "@/lib/stripe.server";
import { sendGutnberActivationEmail } from "@/lib/emails/send-activation.server";
import { notifyAdmin } from "@/lib/emails/notify-admin.server";


export const Route = createFileRoute("/api/public/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const signature = request.headers.get("stripe-signature");
        const whSecret = process.env.STRIPE_WEBHOOK_SECRET;
        if (!signature || !whSecret) {
          return new Response("Missing signature or secret", { status: 400 });
        }
        const body = await request.text();
        const stripe = getStripe();

        let event: Stripe.Event;
        try {
          event = stripe.webhooks.constructEvent(body, signature, whSecret);
        } catch (err) {
          console.error("[stripe-webhook] signature verify failed", err);
          return new Response("Invalid signature", { status: 401 });
        }

        try {
          switch (event.type) {
            case "checkout.session.completed": {
              const session = event.data.object as Stripe.Checkout.Session;
              const stripeCustomerId =
                typeof session.customer === "string" ? session.customer : session.customer?.id;
              const email = session.customer_email ?? session.customer_details?.email ?? session.metadata?.guest_email ?? null;

              if (stripeCustomerId && email) {
                await supabaseAdmin
                  .from("customers")
                  .upsert(
                    {
                      stripe_customer_id: stripeCustomerId,
                      email,
                      user_id: session.metadata?.supabase_user_id ?? null,
                    },
                    { onConflict: "stripe_customer_id" },
                  );
              }

              // Guest checkout: auto-invite user to set password
              if (session.metadata?.guest_email && email) {
                try {
                  // Check if a Supabase auth user already exists with that email
                  const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
                  const exists = existingUsers?.users?.some(
                    (u) => (u.email ?? "").toLowerCase() === email.toLowerCase(),
                  );
                  if (!exists) {
                    const siteUrl = process.env.SITE_URL ?? "";
                    const redirectTo = siteUrl ? `${siteUrl}/cuenta` : undefined;
                    // Generate the invite action link WITHOUT sending Supabase's default email.
                    const { data: linkData, error: linkErr } =
                      await supabaseAdmin.auth.admin.generateLink({
                        type: "invite",
                        email,
                        options: redirectTo ? { redirectTo } : undefined,
                      });
                    if (linkErr) throw linkErr;
                    const actionLink = linkData?.properties?.action_link;
                    if (actionLink) {
                      await sendGutnberActivationEmail({ to: email, actionLink });
                    }
                  } else if (stripeCustomerId) {

                    // Link existing user to this customer row if not linked
                    const user = existingUsers!.users!.find(
                      (u) => (u.email ?? "").toLowerCase() === email.toLowerCase(),
                    )!;
                    await supabaseAdmin
                      .from("customers")
                      .update({ user_id: user.id })
                      .eq("stripe_customer_id", stripeCustomerId)
                      .is("user_id", null);
                  }
                } catch (e) {
                  console.error("[stripe-webhook] guest invite failed", e);
                }
              }
              break;
            }
            case "customer.subscription.created":
            case "customer.subscription.updated":
            case "customer.subscription.deleted": {
              const sub = event.data.object as Stripe.Subscription;
              await upsertSubscription(sub);
              if (event.type === "customer.subscription.created") {
                try {
                  const stripeCustomerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
                  const { data: customer } = await supabaseAdmin
                    .from("customers")
                    .select("email")
                    .eq("stripe_customer_id", stripeCustomerId)
                    .maybeSingle();
                  await notifyAdmin({
                    subject: `Nueva suscripción: ${customer?.email ?? stripeCustomerId}`,
                    text: `Suscripción creada en Stripe.\n\nEmail: ${customer?.email ?? "(desconocido)"}\nStripe customer: ${stripeCustomerId}\nStripe sub: ${sub.id}\nStatus: ${sub.status}`,
                  });
                } catch (e) {
                  console.error("admin notify (subscription) failed", e);
                }
              }
              break;
            }
            case "invoice.payment_failed": {
              const invoice = event.data.object as Stripe.Invoice;
              const subId = typeof (invoice as unknown as { subscription?: string }).subscription === "string"
                ? (invoice as unknown as { subscription: string }).subscription
                : undefined;
              if (subId) {
                await supabaseAdmin
                  .from("subscriptions")
                  .update({ status: "past_due" })
                  .eq("stripe_subscription_id", subId);
              }
              break;
            }
            default:
              break;
          }
        } catch (err) {
          console.error("[stripe-webhook] handler error", err);
          return new Response("Handler error", { status: 500 });
        }
        return new Response("ok");
      },
    },
  },
});

async function upsertSubscription(sub: Stripe.Subscription) {
  const stripeCustomerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const { data: customer } = await supabaseAdmin
    .from("customers")
    .select("id")
    .eq("stripe_customer_id", stripeCustomerId)
    .maybeSingle();
  if (!customer) {
    console.warn("[stripe-webhook] no customer row for", stripeCustomerId);
    return;
  }

  const item = sub.items.data[0];
  const stripePriceId = item?.price.id ?? null;

  // Try to map back to product/variant
  let variant_id: string | null = null;
  let product_id: string | null = null;
  if (stripePriceId) {
    const { data: variant } = await supabaseAdmin
      .from("product_variants")
      .select("id, product_id")
      .eq("stripe_price_id", stripePriceId)
      .maybeSingle();
    if (variant) {
      variant_id = variant.id;
      product_id = variant.product_id;
    }
  }

  // current_period_* lives on item in newer API versions
  const periodStart = (sub as unknown as { current_period_start?: number }).current_period_start
    ?? item?.current_period_start;
  const periodEnd = (sub as unknown as { current_period_end?: number }).current_period_end
    ?? item?.current_period_end;

  await supabaseAdmin.from("subscriptions").upsert(
    {
      customer_id: customer.id,
      product_id,
      variant_id,
      stripe_subscription_id: sub.id,
      stripe_price_id: stripePriceId,
      status: sub.status,
      current_period_start: periodStart ? new Date(periodStart * 1000).toISOString() : null,
      current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      cancel_at_period_end: sub.cancel_at_period_end ?? false,
      trial_end: sub.trial_end ? new Date(sub.trial_end * 1000).toISOString() : null,
    },
    { onConflict: "stripe_subscription_id" },
  );
}
