-- Séries, compte TikTok et publication. À coller dans Supabase → SQL Editor → Run, APRÈS 002-abonnements.sql.

-- Compte TikTok connecté. Les jetons ne sont lisibles que par le serveur (clé service_role).
create table public.tiktok_comptes (
  user_id uuid primary key references auth.users on delete cascade,
  open_id text not null,
  display_name text,
  avatar_url text,
  access_token text not null,
  refresh_token text not null,
  expire_le timestamptz not null,
  refresh_expire_le timestamptz not null,
  connecte_le timestamptz not null default now()
);
alter table public.tiktok_comptes enable row level security;
create policy "mon compte tiktok" on public.tiktok_comptes for select to authenticated using (user_id = auth.uid());
revoke all on public.tiktok_comptes from anon, authenticated;
grant select (user_id, display_name, avatar_url, connecte_le) on public.tiktok_comptes to authenticated;

-- Une série : une niche, une vidéo par jour à une heure donnée (heure de Paris).
create table public.series (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  niche text not null,
  heure time not null,
  fuseau text not null default 'Europe/Paris',
  active boolean not null default true,
  dernier_creneau timestamptz,       -- dernier créneau traité (évite de le refaire)
  derniere_erreur text,
  created_at timestamptz not null default now()
);
create index series_actives_idx on public.series (active);
alter table public.series enable row level security;
create policy "mes series" on public.series for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke insert, update on public.series from anon, authenticated;
grant insert (niche, heure) on public.series to authenticated;
grant update (niche, heure, active) on public.series to authenticated;

-- Publication de chaque vidéo. Écrit par le serveur et le worker seulement.
alter table public.videos
  add column serie_id uuid references public.series on delete set null,
  add column creneau timestamptz,
  add column publication_status text check (publication_status in
    ('a_valider', 'programmee', 'en_publication', 'brouillon_en_cours', 'publiee', 'brouillon_envoye', 'echec')),
  add column publier_le timestamptz,
  add column publication jsonb,       -- choix validés par l'utilisateur (post_info TikTok)
  add column tiktok_publish_id text,
  add column publication_erreur text;
create unique index videos_serie_creneau_idx on public.videos (serie_id, creneau) where serie_id is not null;
create index videos_publication_idx on public.videos (publication_status, publier_le);

-- Appelé chaque minute par le worker : crée la vidéo de chaque série 2 h avant son créneau, une seule fois.
-- Si le quota ou l'abonnement bloque, l'erreur est renvoyée pour prévenir l'utilisateur par email.
create function public.creer_videos_series() returns table (r_serie_id uuid, r_user_id uuid, r_erreur text)
language plpgsql security definer set search_path = '' as $$
declare s public.series; c timestamptz; jour timestamp;
begin
  for s in select * from public.series where active loop
    jour := date_trunc('day', now() at time zone s.fuseau);
    c := (jour + s.heure) at time zone s.fuseau;
    if c <= now() then c := (jour + interval '1 day' + s.heure) at time zone s.fuseau; end if;
    continue when now() < c - interval '2 hours' or s.dernier_creneau is not distinct from c;
    update public.series set dernier_creneau = c, derniere_erreur = null where id = s.id;
    begin
      insert into public.videos (user_id, niche, serie_id, creneau, publier_le) values (s.user_id, s.niche, s.id, c, c);
    exception when others then
      update public.series set derniere_erreur = sqlerrm where id = s.id;
      r_serie_id := s.id; r_user_id := s.user_id; r_erreur := sqlerrm;
      return next;
    end;
  end loop;
end $$;

-- Le worker prend la prochaine publication due : validée → publication directe ; pas validée à temps → brouillon.
create function public.prendre_publication() returns setof public.videos
language sql security definer set search_path = '' as $$
  update public.videos v
  set publication_status = case when v.publication_status = 'programmee' then 'en_publication' else 'brouillon_en_cours' end,
      updated_at = now()
  where v.id = (
    select id from public.videos
    where publication_status in ('programmee', 'a_valider') and publier_le <= now() and status = 'pret'
    order by publier_le
    limit 1
    for update skip locked
  )
  returning v.*;
$$;

revoke execute on function public.creer_videos_series(), public.prendre_publication() from public, anon, authenticated;
grant execute on function public.creer_videos_series(), public.prendre_publication() to service_role;
