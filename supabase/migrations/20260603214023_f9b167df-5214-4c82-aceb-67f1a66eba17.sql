GRANT SELECT ON public.product_content TO authenticated;

CREATE POLICY "Subscribers can read their product content"
ON public.product_content
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.subscriptions s
    JOIN public.customers c ON c.id = s.customer_id
    WHERE c.user_id = auth.uid()
      AND s.product_id = product_content.product_id
      AND s.status IN ('active', 'trialing')
  )
);