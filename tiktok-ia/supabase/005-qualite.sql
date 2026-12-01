-- Qualité vidéo : personnages récurrents, musique, scènes modifiables. À coller dans Supabase → SQL Editor → Run, APRÈS 004.

-- Personnage récurrent de chaque utilisateur pour chaque niche (image de référence dans le bucket « videos »).
create table public.personnages (
  user_id uuid not null references auth.users on delete cascade,
  niche text not null,
  description text not null,
  fichier text not null,             -- <user_id>/personnages/<niche>.jpg
  created_at timestamptz not null default now(),
  primary key (user_id, niche)
);
alter table public.personnages enable row level security;
create policy "mes personnages" on public.personnages for select to authenticated using (user_id = auth.uid());
create policy "oublier mon personnage" on public.personnages for delete to authenticated using (user_id = auth.uid());
revoke insert, update on public.personnages from anon, authenticated;

-- Éléments du montage gardés 30 jours avec la vidéo (images, voix, minutage) : permettent de refaire une scène.
alter table public.videos
  add column rendu jsonb,
  add column regenerations int not null default 0,
  add column scene_a_refaire int;

-- Refaire l'image d'une scène : l'utilisateur appelle cette fonction, le worker refait l'image et remonte la vidéo.
-- 5 fois max par vidéo (coût borné), seulement sur ses vidéos prêtes et pas encore parties sur TikTok.
create function public.refaire_scene(p_video uuid, p_scene int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.videos
  set status = 'en_attente', etape = 'Nouvelle image en file d''attente', scene_a_refaire = p_scene,
      regenerations = regenerations + 1, tentatives = 0, prochain_essai = now(), erreur = null, updated_at = now()
  where id = p_video and user_id = auth.uid() and status = 'pret' and regenerations < 5 and fichier is not null
    and rendu is not null and p_scene >= 0 and p_scene < jsonb_array_length(rendu -> 'images')
    and (publication_status is null or publication_status in ('a_valider', 'echec'));
  if not found then
    raise exception 'Impossible de refaire cette scène : vidéo en cours, déjà envoyée sur TikTok, ou 5 changements déjà faits.';
  end if;
end $$;
revoke execute on function public.refaire_scene(uuid, int) from public, anon;
grant execute on function public.refaire_scene(uuid, int) to authenticated;

-- Musiques libres de droits : déposées par toi dans le bucket « musique », dossiers <niche>/ ou commun/.
insert into storage.buckets (id, name, public) values ('musique', 'musique', false) on conflict (id) do nothing;
