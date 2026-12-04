-- Site-wide content the owner edits in /admin/site: contact details, page texts and photos.
-- One row per kind ("contacts", "texts", "photos"); `data` only holds what the owner changed,
-- the rest comes from the defaults in the code. Photos go to the `listing-photos` bucket under
-- `site/`. Only the server reads and writes this table (with the service key).
create table if not exists site_content (
  key text primary key check (key in ('contacts', 'texts', 'photos')),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table site_content enable row level security;

notify pgrst, 'reload schema';
