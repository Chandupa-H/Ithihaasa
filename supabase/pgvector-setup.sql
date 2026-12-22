-- Optional pgvector semantic search setup for Itihaasa
-- Run this in Supabase SQL Editor if you later add an embedding provider (e.g. OpenAI / Gemini)
-- to generate vector embeddings for inscriptions and rulers.

create extension if not exists vector;

-- 1. Add embedding column to inscriptions (1536 dims for text-embedding-3-small, or 768 for Gemini)
alter table public.inscriptions
  add column if not exists embedding vector(1536);

create index if not exists inscriptions_embedding_idx
  on public.inscriptions
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- 2. Similarity search RPC function
create or replace function public.match_inscriptions (
  query_embedding vector(1536),
  match_threshold float default 0.5,
  match_count int default 8
)
returns table (
  id bigint,
  url_id bigint,
  inscription_number text,
  site text,
  period_text text,
  script text,
  language text,
  transliteration text,
  translation text,
  publication text,
  similarity float
)
language sql stable
as $$
  select
    i.id,
    i.url_id,
    i.inscription_number::text,
    i.site,
    i.period_text,
    i.script,
    i.language,
    i.transliteration,
    i.translation,
    i.publication,
    1 - (i.embedding <=> query_embedding) as similarity
  from public.inscriptions i
  where i.embedding is not null
    and 1 - (i.embedding <=> query_embedding) > match_threshold
  order by i.embedding <=> query_embedding
  limit match_count;
$$;
