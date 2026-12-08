-- Payment details + team admin permissions (applied remotely as payment_details_and_team_access)

INSERT INTO public.store_settings (key, value, description)
VALUES (
  'payment_details',
  jsonb_build_object(
    'momo_network', 'MTN',
    'momo_number', '0597558398',
    'momo_number_display', '059 755 8398',
    'momo_account_name', 'AGYEI AFIA ADUTWUMWAA',
    'bank_name', '',
    'bank_account_number', '',
    'bank_account_name', '',
    'notes', ''
  ),
  'MoMo and bank details shown to customers at payment'
)
ON CONFLICT (key) DO UPDATE SET
  value = EXCLUDED.value,
  description = EXCLUDED.description,
  updated_at = now();

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS admin_permissions jsonb DEFAULT '[]'::jsonb;

CREATE OR REPLACE FUNCTION public.is_store_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'::user_role
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('admin'::user_role, 'staff'::user_role)
  );
$$;

CREATE OR REPLACE FUNCTION public.has_admin_permission(perm text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
      AND (
        p.role = 'admin'::user_role
        OR (
          p.role = 'staff'::user_role
          AND p.admin_permissions ? perm
        )
      )
  );
$$;

CREATE OR REPLACE FUNCTION public.lookup_profile_for_team(p_email text)
RETURNS TABLE (id uuid, email text, full_name text, role user_role)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_store_admin() THEN
    RAISE EXCEPTION 'Only store admins can look up team members';
  END IF;

  RETURN QUERY
  SELECT p.id, p.email, p.full_name, p.role
  FROM public.profiles p
  WHERE lower(p.email) = lower(trim(p_email))
  LIMIT 1;
END;
$$;

DROP POLICY IF EXISTS "Admins manage team profiles" ON public.profiles;
CREATE POLICY "Admins manage team profiles"
  ON public.profiles
  FOR UPDATE
  USING (public.is_store_admin())
  WITH CHECK (public.is_store_admin());

DROP POLICY IF EXISTS "Admins view all profiles for team" ON public.profiles;
CREATE POLICY "Admins view all profiles for team"
  ON public.profiles
  FOR SELECT
  USING (public.is_store_admin() OR auth.uid() = id OR public.is_admin_or_staff());

DROP POLICY IF EXISTS "Staff view settings" ON public.store_settings;
DROP POLICY IF EXISTS "Public can view store settings" ON public.store_settings;
DROP POLICY IF EXISTS "Staff manage settings" ON public.store_settings;
DROP POLICY IF EXISTS "Admin and staff read settings" ON public.store_settings;
DROP POLICY IF EXISTS "Admin manage settings" ON public.store_settings;

CREATE POLICY "Admin and staff read settings"
  ON public.store_settings
  FOR SELECT
  USING (public.is_admin_or_staff());

CREATE POLICY "Admin manage settings"
  ON public.store_settings
  FOR ALL
  USING (public.is_store_admin())
  WITH CHECK (public.is_store_admin());
