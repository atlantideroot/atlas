-- =====================================================================
--  L'Atlas — votes des lecteurs (« Intéressant ») sur la page Actualités
--  À coller une seule fois dans Supabase : SQL Editor → New query → Run.
--
--  Principe : aucune connexion demandée. Chaque navigateur reçoit un
--  identifiant anonyme aléatoire (stocké chez le lecteur). La base garde
--  un vote par article et par navigateur, et limite le nombre de votes
--  par adresse IP (stockée seulement sous forme d'empreinte).
--  Les tables ne sont lisibles ni modifiables directement : le site passe
--  uniquement par les trois fonctions ci-dessous.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.votes (
  article   text        not null check (article ~ '^[0-9a-f]{12}$'),
  votant    uuid        not null,
  ip        text        not null,
  cree_le   timestamptz not null default now(),
  primary key (article, votant)
);
create index if not exists votes_cree_le on public.votes (cree_le);
create index if not exists votes_ip on public.votes (ip, cree_le);

alter table public.votes enable row level security;   -- aucune politique : accès direct refusé
revoke all on public.votes from anon, authenticated;

-- Empreinte de l'adresse IP du lecteur (jamais stockée en clair)
create or replace function public._ip_lecteur() returns text
language sql stable as $$
  select encode(extensions.digest(
    coalesce(split_part(current_setting('request.headers', true)::json->>'x-forwarded-for', ',', 1), 'inconnue')
    || 'atlas-sel', 'sha256'), 'hex');
$$;

-- Voter ou retirer son vote. Renvoie le nouveau total de l'article.
create or replace function public.voter(p_article text, p_votant uuid, p_oui boolean)
returns integer
language plpgsql security definer set search_path = public as $$
declare v_ip text := public._ip_lecteur();
begin
  if p_article !~ '^[0-9a-f]{12}$' then raise exception 'article invalide'; end if;
  if p_oui then
    -- garde-fous anti-abus : 120 votes par heure et 6 votes par article et par jour pour une même IP
    if (select count(*) from votes where ip = v_ip and cree_le > now() - interval '1 hour') >= 120
       or (select count(*) from votes where ip = v_ip and article = p_article and cree_le > now() - interval '1 day') >= 6 then
      raise exception 'trop de votes, réessayez plus tard';
    end if;
    insert into votes (article, votant, ip) values (p_article, p_votant, v_ip) on conflict do nothing;
  else
    delete from votes where article = p_article and votant = p_votant;
  end if;
  return (select count(*) from votes where article = p_article);
end $$;

-- Totaux pour une liste d'articles, et ceux pour lesquels ce navigateur a voté.
create or replace function public.totaux(p_articles text[], p_votant uuid)
returns table (article text, n integer, moi boolean)
language sql stable security definer set search_path = public as $$
  select v.article, count(*)::int, bool_or(v.votant = p_votant)
  from votes v where v.article = any (p_articles[1:600])
  group by v.article;
$$;

-- Articles ayant reçu le plus de votes depuis une date (jour, semaine, mois).
create or replace function public.palmares(p_depuis timestamptz, p_n integer default 30)
returns table (article text, n integer)
language sql stable security definer set search_path = public as $$
  select article, count(*)::int as n from votes
  where cree_le >= greatest(p_depuis, now() - interval '40 days')
  group by article order by n desc, max(cree_le) desc
  limit least(greatest(p_n, 1), 50);
$$;

revoke all on function public.voter(text, uuid, boolean), public.totaux(text[], uuid), public.palmares(timestamptz, integer), public._ip_lecteur() from public;
grant execute on function public.voter(text, uuid, boolean), public.totaux(text[], uuid), public.palmares(timestamptz, integer) to anon, authenticated;
