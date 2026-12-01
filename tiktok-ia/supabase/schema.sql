-- Base de données de l'appli. À coller une seule fois dans Supabase → SQL Editor → Run.

-- Niches choisies par chaque utilisateur
create table public.niches_choisies (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  niche text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, niche)
);
alter table public.niches_choisies enable row level security;
create policy "mes niches" on public.niches_choisies for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Une ligne par vidéo : c'est aussi la file d'attente du worker.
create table public.videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  niche text not null,
  status text not null default 'en_attente' check (status in ('en_attente', 'en_cours', 'pret', 'erreur')),
  etape text not null default 'En file d''attente',
  erreur text,
  tentatives int not null default 0,
  prochain_essai timestamptz not null default now(),
  demarre_le timestamptz,
  script jsonb,
  couts jsonb not null default '[]',          -- détail : [{ api, detail, usd }]
  cout_total_usd numeric(10, 4) not null default 0,
  fichier text,                                -- chemin dans le bucket « videos »
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index videos_file_idx on public.videos (status, prochain_essai);
create index videos_user_idx on public.videos (user_id, created_at desc);
alter table public.videos enable row level security;
create policy "lire mes videos" on public.videos for select to authenticated using (user_id = auth.uid());
create policy "creer mes videos" on public.videos for insert to authenticated with check (user_id = auth.uid());
-- Un utilisateur ne fournit que la niche : statut, coûts et fichier sont écrits par le worker seul.
revoke insert, update, delete on public.videos from anon, authenticated;
grant insert (niche) on public.videos to authenticated;

-- Limite : 5 vidéos par utilisateur sur 24 h glissantes (échecs compris : ils coûtent aussi).
create function public.limite_videos() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Verrou par utilisateur : deux clics simultanés ne passent pas tous les deux.
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));
  if (select count(*) from public.videos
      where user_id = new.user_id and created_at > now() - interval '24 hours') >= 5 then
    raise exception 'Limite atteinte : 5 vidéos par 24 h. Réessaie plus tard.';
  end if;
  return new;
end $$;
create trigger limite_videos before insert on public.videos
  for each row execute function public.limite_videos();

-- Le worker prend la prochaine vidéo à faire. « skip locked » : deux workers ne prennent jamais la même.
-- Une vidéo « en_cours » depuis plus de 15 min (worker planté ou redéployé) est reprise.
create function public.prendre_video() returns setof public.videos
language sql security definer set search_path = '' as $$
  update public.videos v
  set status = 'en_cours', demarre_le = now(), tentatives = v.tentatives + 1,
      etape = 'Démarrage…', erreur = null, updated_at = now()
  where v.id = (
    select id from public.videos
    where (status = 'en_attente' and prochain_essai <= now())
       or (status = 'en_cours' and demarre_le < now() - interval '15 minutes')
    order by created_at
    limit 1
    for update skip locked
  )
  returning v.*;
$$;
revoke execute on function public.prendre_video() from public, anon, authenticated;
grant execute on function public.prendre_video() to service_role;

-- Fichiers vidéo privés : chacun ne lit que son dossier « <son id>/… ».
insert into storage.buckets (id, name, public) values ('videos', 'videos', false) on conflict (id) do nothing;
create policy "lire mes fichiers video" on storage.objects for select to authenticated
  using (bucket_id = 'videos' and (storage.foldername(name))[1] = auth.uid()::text);
