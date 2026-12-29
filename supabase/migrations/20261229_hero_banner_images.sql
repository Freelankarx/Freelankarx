alter table public.brand_settings
  add column if not exists hero_image_desktop text default '',
  add column if not exists hero_image_mobile text default '';
