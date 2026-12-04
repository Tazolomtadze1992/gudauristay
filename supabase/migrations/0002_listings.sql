-- Apartments, editable by the owner in /admin. `data` holds everything shown on the site
-- (texts in three languages, price, rooms, amenities, photos, map position); see `Listing` in
-- src/lib/listings.ts. Only the server reads and writes this table (with the service key).
create table if not exists listings (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  position int not null default 0,
  hidden boolean not null default false,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table listings enable row level security;

-- Apartment photos. Public to read (they are shown on the site); uploads go through one-time
-- upload links the server makes after checking the owner is signed in.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-photos', 'listing-photos', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

notify pgrst, 'reload schema';
