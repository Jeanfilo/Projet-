-- Statistiques TikTok par vidéo et chiffres du tableau de bord admin. À coller dans Supabase → SQL Editor → Run, APRÈS 005.

alter table public.videos
  add column tiktok_video_id text,   -- identifiant du post public (absent pour un post privé ou un brouillon)
  add column vues bigint,
  add column likes bigint,
  add column commentaires bigint,
  add column partages bigint,
  add column stats_le timestamptz;
create index videos_stats_idx on public.videos (tiktok_video_id) where tiktok_video_id is not null;

-- Tous les chiffres du tableau de bord en un appel. Réservé au serveur (clé service_role) : jamais au navigateur.
create function public.stats_admin() returns jsonb
language sql stable security definer set search_path = '' as $$
  with v30 as (select * from public.videos where created_at > now() - interval '30 days')
  select jsonb_build_object(
    'utilisateurs', (select count(*) from auth.users),
    'nouveaux_7j', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'nouveaux_30j', (select count(*) from auth.users where created_at > now() - interval '30 days'),
    'abonnes', (select coalesce(jsonb_object_agg(plan, n), '{}') from
      (select coalesce(plan, '?') plan, count(*) n from public.abonnements where status in ('active', 'trialing') group by 1) x),
    'impayes', (select count(*) from public.abonnements where status in ('past_due', 'unpaid')),
    'annulations_prevues', (select count(*) from public.abonnements where status in ('active', 'trialing') and annulation_le is not null),
    'videos_30j', (select coalesce(jsonb_object_agg(status, n), '{}') from (select status, count(*) n from v30 group by 1) x),
    'publications_30j', (select coalesce(jsonb_object_agg(publication_status, n), '{}') from
      (select publication_status, count(*) n from v30 where publication_status is not null group by 1) x),
    'cout_30j_usd', (select coalesce(sum(cout_total_usd), 0) from v30),
    'vues_30j', (select coalesce(sum(vues), 0) from v30),
    'par_jour', (select jsonb_agg(jsonb_build_object('jour', j::date, 'videos', coalesce(n, 0), 'cout_usd', coalesce(c, 0)) order by j)
      from generate_series(date_trunc('day', now()) - interval '29 days', date_trunc('day', now()), interval '1 day') j
      left join (select date_trunc('day', created_at) d, count(*) n, sum(cout_total_usd) c from v30 group by 1) x on x.d = j),
    'top_couts', (select coalesce(jsonb_agg(t), '[]') from (
      select u.email, a.plan, count(v.id) videos, round(sum(v.cout_total_usd), 2) cout_usd
      from v30 v join auth.users u on u.id = v.user_id left join public.abonnements a on a.user_id = v.user_id
      group by u.email, a.plan order by sum(v.cout_total_usd) desc limit 10) t)
  );
$$;
revoke execute on function public.stats_admin() from public, anon, authenticated;
grant execute on function public.stats_admin() to service_role;
