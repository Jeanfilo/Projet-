-- Vérifie la sécurité, la limite quotidienne et la file d'attente. Chaque bloc lève une erreur si un test échoue.
\set ON_ERROR_STOP on
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
-- A et B ont un abonnement large : ici on teste la sécurité, la limite par 24 h et la file
insert into abonnements (user_id, plan, quota, status, periode_debut, periode_fin)
select id, 'pro', 100, 'active', now() - interval '1 day', now() + interval '29 days' from auth.users;

-- Utilisateur A
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into videos (niche) values ('faits');
insert into niches_choisies (niche) values ('faits');

do $$ begin
  insert into videos (niche, status) values ('faits', 'pret');
  raise exception 'ÉCHEC : un utilisateur a pu choisir le statut';
exception when insufficient_privilege then null; end $$;

do $$ begin
  update videos set cout_total_usd = 0;
  raise exception 'ÉCHEC : un utilisateur a pu modifier une vidéo';
exception when insufficient_privilege then null; end $$;

do $$ begin
  perform * from prendre_video();
  raise exception 'ÉCHEC : un utilisateur a pu appeler le worker';
exception when insufficient_privilege then null; end $$;

do $$ begin
  insert into niches_choisies (user_id, niche) values ('00000000-0000-0000-0000-00000000000b', 'faits');
  raise exception 'ÉCHEC : A a écrit une niche au nom de B';
exception when insufficient_privilege then null; end $$;

-- Limite : 4 de plus passent (5 au total), la 6e est refusée
insert into videos (niche) select 'faits' from generate_series(1, 4);
do $$ begin
  insert into videos (niche) values ('faits');
  raise exception 'ÉCHEC : la 6e vidéo est passée';
exception when raise_exception then
  if sqlerrm not like 'Limite atteinte%' then raise; end if;
end $$;

-- Utilisateur B ne voit rien de A
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
do $$ begin
  if (select count(*) from videos) <> 0 or (select count(*) from niches_choisies) <> 0 then
    raise exception 'ÉCHEC : B voit les données de A';
  end if;
end $$;
insert into videos (niche) values ('histoire'); -- B a sa propre limite

-- Fichiers : B ne lit que son dossier
reset role;
insert into storage.objects (bucket_id, name) values
  ('videos', '00000000-0000-0000-0000-00000000000a/v1.mp4'),
  ('videos', '00000000-0000-0000-0000-00000000000b/v2.mp4');
set role authenticated;
do $$ begin
  if (select array_agg(name) from storage.objects) <> array['00000000-0000-0000-0000-00000000000b/v2.mp4'] then
    raise exception 'ÉCHEC : B voit des fichiers qui ne sont pas les siens';
  end if;
end $$;

-- Worker : prend la plus ancienne, jamais deux fois la même
reset role;
set role service_role;
do $$
declare a uuid; b uuid; n int;
begin
  select id into a from prendre_video();
  select id into b from prendre_video();
  if a is null or b is null or a = b then raise exception 'ÉCHEC : file d''attente'; end if;
  select tentatives into n from videos where id = a;
  if n <> 1 or (select status from videos where id = a) <> 'en_cours' then raise exception 'ÉCHEC : statut après prise'; end if;
  -- Une vidéo bloquée en_cours depuis 20 min est reprise
  update videos set demarre_le = now() - interval '20 minutes' where id = a;
  if not exists (select 1 from prendre_video() where id = a and tentatives = 2) then
    raise exception 'ÉCHEC : vidéo bloquée non reprise';
  end if;
  -- Une vidéo en attente de relance plus tard n'est pas prise
  update videos set status = 'en_attente', prochain_essai = now() + interval '5 minutes' where status <> 'en_cours';
  if exists (select 1 from prendre_video()) then raise exception 'ÉCHEC : relance prise trop tôt'; end if;
end $$;
\echo TOUS LES TESTS SQL PASSENT
