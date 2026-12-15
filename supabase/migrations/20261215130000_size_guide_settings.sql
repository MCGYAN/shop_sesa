-- Global size guide in store_settings (bust / waist / hip cm)

INSERT INTO public.store_settings (key, value, description)
VALUES (
  'size_guide',
  jsonb_build_object(
    'note', 'Measurements in centimetres. If you are between sizes, we recommend sizing up for ease.',
    'rows', jsonb_build_array(
      jsonb_build_object('size', 'XS', 'bust', '78–82', 'waist', '60–64', 'hip', '84–88'),
      jsonb_build_object('size', 'S', 'bust', '82–86', 'waist', '64–68', 'hip', '88–92'),
      jsonb_build_object('size', 'M', 'bust', '86–90', 'waist', '68–72', 'hip', '92–96'),
      jsonb_build_object('size', 'L', 'bust', '90–96', 'waist', '72–78', 'hip', '96–102'),
      jsonb_build_object('size', 'XL', 'bust', '96–102', 'waist', '78–84', 'hip', '102–108')
    )
  ),
  'Global product size guide (bust / waist / hip in cm)'
)
ON CONFLICT (key) DO NOTHING;
