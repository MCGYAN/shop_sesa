-- Homepage hero config (single / slider) in store_settings + media update policy

INSERT INTO public.store_settings (key, value, description)
VALUES (
  'homepage_hero',
  jsonb_build_object(
    'mode', 'slider',
    'slides', jsonb_build_array(
      jsonb_build_object(
        'id', 'slide-1',
        'desktop', '/hero-slide-1-desktop.jpg',
        'mobile', '/hero-slide-1-mobile.jpg',
        'alt', 'SESA campaign — friends in coordinated beige athleisure'
      ),
      jsonb_build_object(
        'id', 'slide-2',
        'desktop', '/hero-slide-2-desktop.jpg',
        'mobile', '/hero-slide-2-mobile.webp',
        'alt', 'SESA campaign — striped styles and shopping bags'
      ),
      jsonb_build_object(
        'id', 'slide-3',
        'desktop', '/hero-slide-3-desktop.jpg',
        'mobile', '/hero-slide-3-mobile.webp',
        'alt', 'SESA campaign — presenting the SESA bag'
      ),
      jsonb_build_object(
        'id', 'slide-4',
        'desktop', '/hero-slide-4-desktop.jpg',
        'mobile', '/hero-slide-4-mobile.webp',
        'alt', 'SESA campaign — stillness with the SESA bag'
      ),
      jsonb_build_object(
        'id', 'slide-5',
        'desktop', '/hero-slide-5-desktop.jpg',
        'mobile', '/hero-slide-5-mobile.webp',
        'alt', 'SESA campaign — polished beige athleisure group'
      ),
      jsonb_build_object(
        'id', 'slide-6',
        'desktop', '/hero-slide-6-desktop.jpg',
        'mobile', '/hero-slide-6-mobile.webp',
        'alt', 'SESA campaign — smiling with SESA shopping bag'
      )
    )
  ),
  'Homepage hero: single image or slider with desktop 16:9 and mobile 9:16 slots'
)
ON CONFLICT (key) DO NOTHING;

DROP POLICY IF EXISTS "Admin update access for media" ON storage.objects;
CREATE POLICY "Admin update access for media" ON storage.objects
  FOR UPDATE USING (bucket_id = 'media' AND is_admin_or_staff() = true)
  WITH CHECK (bucket_id = 'media' AND is_admin_or_staff() = true);
