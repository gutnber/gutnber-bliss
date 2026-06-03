## Goal

Close the `product_content_no_user_select_policy` finding by ensuring every buyer is an authenticated user, and add an RLS SELECT policy on `product_content` so paying subscribers (and only them) can read their content URL — no admin bypass required.

## Changes

### 1. Remove guest checkout

- `src/lib/billing.functions.ts`: delete `createGuestCheckoutSession`.
- `src/routes/precios.tsx` and `src/routes/cursos.tsx`:
  - Remove the guest-email dialog and `guestCheckout` wiring.
  - When an unauthenticated visitor clicks "Comprar / Suscribirme", redirect to `/auth?redirect=<current-path>` instead of opening the guest dialog.
- `src/routes/auth.tsx` (or current login route): after successful sign-in / sign-up, honor `redirect` query param so users return to pricing/courses and complete checkout in one click.

No copy/marketing change — only the dialog goes away.

### 2. Database migration

Add a subscriber-gated SELECT policy on `product_content`:

```text
- Keep existing admin ALL policy and service_role grant.
- GRANT SELECT ON public.product_content TO authenticated.
- New policy "Subscribers can read their product content" FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.subscriptions s
      WHERE s.user_id = auth.uid()
        AND s.product_id = product_content.product_id
        AND s.status IN ('active','trialing')
    )
  )
```

(Confirmed `subscriptions` has `user_id`, `product_id`, `status` — schema already in place.)

### 3. Buyer-facing content delivery (thin)

- Add `getMyProductContentUrl(productId)` server fn in `src/lib/catalog-api.functions.ts` (new file or existing) using `requireSupabaseAuth` — reads via the user-scoped supabase client, so RLS enforces ownership. Returns `{ contentUrl: string | null }`.
- No UI page is added in this task; the function is the canonical read path so future "My content" pages never need `supabaseAdmin`.

### 4. Webhook safety

`stripe-webhook.ts` already links `customers` to `user_id` by email via the `handle_new_user` trigger. Since guest checkout is gone, every successful payment now corresponds to an authenticated `user_id`. No webhook code change needed; verify by reading once.

### 5. Close the finding

Mark `product_content_no_user_select_policy` as fixed with an explanation pointing at the new RLS policy + auth-required checkout, and update `@security-memory` to record: "product_content reads must be RLS-gated by active subscription; never re-introduce guest checkout for purchased-content products."

## Out of scope

- Adding "My purchased content" UI page (separate task).
- Changing the existing admin ProductCatalog editor.
- Leaked password protection toggle (user-side Supabase setting).
