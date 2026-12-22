-- =====================================================================
--  L'Atlas — confidentialité des votes
--  À coller une seule fois dans Supabase : SQL Editor → New query → Run.
--  1. Remplace la clé publique des empreintes d'adresse IP par une clé secrète
--     tirée au hasard, connue de la base seulement.
--  2. Efface les empreintes au bout de 7 jours et les votes au bout de 24 mois,
--     chaque nuit à 3 h 17 (UTC).
--  Ensuite : passer EFFACEMENT à true dans src/pages/Legal.jsx, puis npm run build.
-- =====================================================================
begin;

create table if not exists public.cle_ip (une boolean primary key default true check (une), cle text not null);
alter table public.cle_ip enable row level security;   -- aucune politique : accès direct refusé
revoke all on public.cle_ip from anon, authenticated;
insert into public.cle_ip (cle) values (encode(extensions.gen_random_bytes(32), 'hex')) on conflict do nothing;

-- appelée seulement par voter(), qui s'exécute avec les droits du propriétaire
create or replace function public._ip_lecteur() returns text
language sql stable as $$
  select encode(extensions.hmac(
    coalesce(split_part(current_setting('request.headers', true)::json->>'x-forwarded-for', ',', 1), 'inconnue'),
    (select cle from public.cle_ip), 'sha256'), 'hex');
$$;
revoke all on function public._ip_lecteur() from public, anon, authenticated;

-- les anciennes empreintes, calculées avec la clé publique, sont effacées tout de suite
update public.votes set ip = 'effacee' where ip <> 'effacee';

create extension if not exists pg_cron;
select cron.schedule('atlas-effacement', '17 3 * * *', $$
  update public.votes set ip = 'effacee' where ip <> 'effacee' and cree_le < now() - interval '7 days';
  delete from public.votes where cree_le < now() - interval '24 months';
$$);

commit;
