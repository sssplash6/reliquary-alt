-- Run this in your Supabase SQL Editor (Dashboard → SQL Editor → New query)

create table if not exists words (
  id          uuid primary key default gen_random_uuid(),
  word        text not null,
  pos         text not null default 'adj.',
  definition  text not null,
  quote       text,
  source      text,
  domain      text,
  my_sentence text,
  sightings   integer not null default 1,
  created_at  timestamptz not null default now()
);

-- Index for fast search
create index if not exists words_word_idx on words (word);
create index if not exists words_domain_idx on words (domain);
create index if not exists words_created_at_idx on words (created_at desc);

-- Enable Row Level Security (optional: remove if you want no auth)
-- alter table words enable row level security;

-- Allow all access (single-user vault, no auth needed)
-- If you want to add auth later, replace this with user-specific policies
grant all on words to anon, authenticated;
