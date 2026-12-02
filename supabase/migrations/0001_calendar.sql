-- Owner's calendar: days he blocks by hand, special nightly prices, and the Airbnb / Booking.com
-- calendars he links. Only the website's server reads and writes these tables (with the service
-- key), so row-level security is on with no policies: the public anon key can't touch them.

create table if not exists public.calendar_days (
  listing_id text not null,
  day date not null,
  -- The night starting on this day can't be booked.
  blocked boolean not null default false,
  -- Price for the night starting on this day; null = the apartment's normal price.
  price_usd integer check (price_usd is null or price_usd > 0),
  updated_at timestamptz not null default now(),
  primary key (listing_id, day)
);

create table if not exists public.calendar_feeds (
  listing_id text not null,
  source text not null check (source in ('airbnb', 'booking')),
  -- The iCal link copied from Airbnb / Booking.com.
  url text not null,
  -- Last successfully read bookings: [{ "start": "2026-12-10", "end": "2026-12-14" }, ...]
  -- (end = check-out day). Kept so a failed fetch never makes booked nights look free.
  events jsonb not null default '[]'::jsonb,
  synced_at timestamptz,
  error text,
  primary key (listing_id, source)
);

alter table public.calendar_days enable row level security;
alter table public.calendar_feeds enable row level security;
