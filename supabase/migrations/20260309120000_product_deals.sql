-- Buy-more product deals (e.g. buy 3 of product X get 50% off that product)
CREATE TABLE IF NOT EXISTS public.product_deals (
  id uuid PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  name text NOT NULL,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  buy_quantity integer NOT NULL CHECK (buy_quantity >= 2),
  discount_percent numeric NOT NULL CHECK (discount_percent > 0 AND discount_percent <= 100),
  start_date timestamptz,
  end_date timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_deals_product ON public.product_deals USING btree (product_id);
CREATE INDEX IF NOT EXISTS idx_product_deals_active ON public.product_deals USING btree (is_active);

DROP TRIGGER IF EXISTS update_product_deals_updated_at ON public.product_deals;
CREATE TRIGGER update_product_deals_updated_at
  BEFORE UPDATE ON public.product_deals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE public.product_deals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read active product deals" ON public.product_deals;
CREATE POLICY "Public can read active product deals"
  ON public.product_deals FOR SELECT
  USING (
    is_active = true
    AND (start_date IS NULL OR start_date <= now())
    AND (end_date IS NULL OR end_date >= now())
  );

DROP POLICY IF EXISTS "Staff can manage product deals" ON public.product_deals;
CREATE POLICY "Staff can manage product deals"
  ON public.product_deals FOR ALL
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'staff')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'staff')
  ));

DROP POLICY IF EXISTS "Service role full access to product deals" ON public.product_deals;
CREATE POLICY "Service role full access to product deals"
  ON public.product_deals FOR ALL
  USING (auth.role() = 'service_role');

CREATE OR REPLACE FUNCTION public.increment_coupon_usage(p_coupon_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.coupons
  SET usage_count = COALESCE(usage_count, 0) + 1,
      updated_at = now()
  WHERE id = p_coupon_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_coupon_usage(uuid) TO authenticated, service_role, anon;

-- Coupon usage is counted when payment is confirmed (see mark_order_paid).
