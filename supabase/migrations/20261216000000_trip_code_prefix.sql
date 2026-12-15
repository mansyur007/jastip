-- Awalan kode pesanan per sesi, mis. "GI" → GI-001
alter table public.trips add column code_prefix text not null default '';
