-- Remove over-broad guest SELECT policies that exposed all guest orders to anon clients.
-- Guest order reads now go through /api/orders/lookup with pay_token or order email.

DROP POLICY IF EXISTS "Enable select for guest orders" ON public.orders;
DROP POLICY IF EXISTS "Enable select for guest order items" ON public.order_items;
