-- Vérifie « refaire une scène » et les personnages (lancé après sante-checks.sql).
\set ON_ERROR_STOP on
reset role;
insert into auth.users values ('00000000-0000-0000-0000-0000000000d1'), ('00000000-0000-0000-0000-0000000000d2');
insert into abonnements (user_id, plan, quota, status, periode_debut, periode_fin)
values ('00000000-0000-0000-0000-0000000000d1', 'pro', 70, 'active', now() - interval '1 day', now() + interval '29 days');
insert into personnages values ('00000000-0000-0000-0000-0000000000d1', 'fruits', 'Fraisy', 'd1/personnages/fruits.jpg', now());
insert into videos (id, user_id, niche, status, fichier, rendu, publication_status) values
  ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-0000000000d1', 'fruits', 'pret', 'f.mp4', '{"images":["a","b","c"]}', 'a_valider'),
  ('22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-0000000000d1', 'fruits', 'pret', 'f.mp4', '{"images":["a"]}', 'publiee');

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000d1';
select refaire_scene('11111111-1111-1111-1111-111111111111', 2);
do $$ declare v record; begin
  select * into v from videos where id = '11111111-1111-1111-1111-111111111111';
  if v.status <> 'en_attente' or v.scene_a_refaire <> 2 or v.regenerations <> 1 or v.tentatives <> 0 or v.publication_status <> 'a_valider' then
    raise exception 'ÉCHEC : scène non mise en file correctement (%)', v;
  end if;
end $$;

-- Refusé : vidéo en cours, scène hors limites, vidéo déjà publiée, plus de 5 fois, vidéo d'un autre
do $$ begin
  perform refaire_scene('11111111-1111-1111-1111-111111111111', 0);
  raise exception 'ÉCHEC : scène refaite pendant que la vidéo est en cours';
exception when raise_exception then if sqlerrm not like 'Impossible%' then raise; end if; end $$;
reset role;
update videos set status = 'pret' where id = '11111111-1111-1111-1111-111111111111';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000d1';
do $$ begin
  perform refaire_scene('11111111-1111-1111-1111-111111111111', 3);
  raise exception 'ÉCHEC : scène hors limites acceptée';
exception when raise_exception then if sqlerrm not like 'Impossible%' then raise; end if; end $$;
do $$ begin
  perform refaire_scene('22222222-2222-2222-2222-222222222222', 0);
  raise exception 'ÉCHEC : scène refaite sur une vidéo déjà publiée';
exception when raise_exception then if sqlerrm not like 'Impossible%' then raise; end if; end $$;
reset role;
update videos set regenerations = 5 where id = '11111111-1111-1111-1111-111111111111';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000d1';
do $$ begin
  perform refaire_scene('11111111-1111-1111-1111-111111111111', 0);
  raise exception 'ÉCHEC : 6e changement accepté';
exception when raise_exception then if sqlerrm not like 'Impossible%' then raise; end if; end $$;
reset role;
update videos set regenerations = 0 where id = '11111111-1111-1111-1111-111111111111';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000d2';
do $$ begin
  perform refaire_scene('11111111-1111-1111-1111-111111111111', 0);
  raise exception 'ÉCHEC : D2 a modifié la vidéo de D1';
exception when raise_exception then if sqlerrm not like 'Impossible%' then raise; end if; end $$;

-- Personnages : chacun voit le sien, peut l'oublier, ne peut pas en écrire
do $$ begin
  if exists (select 1 from personnages) then raise exception 'ÉCHEC : D2 voit le personnage de D1'; end if;
  insert into personnages values ('00000000-0000-0000-0000-0000000000d2', 'faits', 'x', 'x', now());
  raise exception 'ÉCHEC : personnage écrit par un utilisateur';
exception when insufficient_privilege then null; end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000d1';
delete from personnages where niche = 'fruits';
do $$ begin
  reset role;
  if exists (select 1 from personnages) then raise exception 'ÉCHEC : personnage non oublié'; end if;
end $$;
\echo TESTS QUALITE OK
