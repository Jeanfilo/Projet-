-- Vérifie les séries, les jetons TikTok et la file de publication (lancé après abonnements-checks.sql).
\set ON_ERROR_STOP on
reset role;
insert into auth.users values ('00000000-0000-0000-0000-0000000000f1'), ('00000000-0000-0000-0000-0000000000f2');
insert into abonnements (user_id, plan, quota, status, periode_debut, periode_fin)
values ('00000000-0000-0000-0000-0000000000f1', 'pro', 70, 'active', now() - interval '1 day', now() + interval '29 days');
insert into tiktok_comptes (user_id, open_id, display_name, access_token, refresh_token, expire_le, refresh_expire_le)
values ('00000000-0000-0000-0000-0000000000f1', 'open1', 'Moi', 'SECRET-ACCESS', 'SECRET-REFRESH', now() + interval '1 day', now() + interval '1 year');

-- L'utilisateur crée ses séries
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000f1';
insert into series (niche, heure) values
  ('faits', ((now() at time zone 'Europe/Paris') + interval '1 hour')::time),   -- dans la fenêtre des 2 h
  ('histoire', ((now() at time zone 'Europe/Paris') + interval '3 hours')::time); -- trop tôt
do $$ begin
  insert into series (niche, heure, dernier_creneau) values ('faits', '18:00', now());
  raise exception 'ÉCHEC : un utilisateur a écrit dernier_creneau';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into series (user_id, niche, heure) values ('00000000-0000-0000-0000-0000000000f2', 'faits', '18:00');
  raise exception 'ÉCHEC : série créée pour un autre';
exception when insufficient_privilege then null; end $$;

-- Jetons TikTok : le pseudo est lisible, les jetons non
do $$ begin
  if (select display_name from tiktok_comptes) <> 'Moi' then raise exception 'ÉCHEC : pseudo illisible'; end if;
end $$;
do $$ begin
  perform access_token from tiktok_comptes;
  raise exception 'ÉCHEC : jeton TikTok lisible depuis le navigateur';
exception when insufficient_privilege then null; end $$;
do $$ begin
  update videos set publication_status = 'programmee';
  raise exception 'ÉCHEC : un utilisateur a programmé une publication lui-même';
exception when insufficient_privilege then null; end $$;

-- F2 sans abonnement, série dans la fenêtre
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000f2';
insert into series (niche, heure) values ('faits', ((now() at time zone 'Europe/Paris') + interval '90 minutes')::time);
do $$ begin
  if (select count(*) from series) <> 1 then raise exception 'ÉCHEC : F2 voit les séries de F1'; end if;
end $$;

-- Le worker planifie
reset role;
set role service_role;
do $$
declare n int; e record;
begin
  select * into e from creer_videos_series();
  if e.r_user_id <> '00000000-0000-0000-0000-0000000000f2' or e.r_erreur not like 'Choisis une formule%' then
    raise exception 'ÉCHEC : erreur de série sans abonnement non signalée (%)', e;
  end if;
  select count(*) into n from videos where serie_id is not null;
  if n <> 1 then raise exception 'ÉCHEC : % vidéos de série au lieu de 1', n; end if;
  if not exists (select 1 from videos v join series s on s.id = v.serie_id
                 where s.niche = 'faits' and v.user_id = '00000000-0000-0000-0000-0000000000f1'
                   and v.creneau > now() and v.creneau <= now() + interval '61 minutes' and v.publier_le = v.creneau) then
    raise exception 'ÉCHEC : mauvais créneau';
  end if;
  -- Une 2e passe ne recrée rien et ne renvoie pas l'erreur (pas de 2e email)
  if exists (select 1 from creer_videos_series()) then raise exception 'ÉCHEC : erreur renvoyée 2 fois'; end if;
  select count(*) into n from videos where serie_id is not null;
  if n <> 1 then raise exception 'ÉCHEC : créneau refait'; end if;
  if (select derniere_erreur from series where user_id = '00000000-0000-0000-0000-0000000000f2') not like 'Choisis%' then
    raise exception 'ÉCHEC : erreur non gardée sur la série';
  end if;
end $$;

-- File de publication
do $$
declare v1 uuid; v2 uuid; v3 uuid; r record;
begin
  insert into videos (user_id, niche, status, publication_status, publier_le)
    values ('00000000-0000-0000-0000-0000000000f1', 'faits', 'pret', 'programmee', now() - interval '1 minute') returning id into v1;
  insert into videos (user_id, niche, status, publication_status, publier_le)
    values ('00000000-0000-0000-0000-0000000000f1', 'faits', 'pret', 'a_valider', now() - interval '30 seconds') returning id into v2;
  insert into videos (user_id, niche, status, publication_status, publier_le)
    values ('00000000-0000-0000-0000-0000000000f1', 'faits', 'pret', 'programmee', now() + interval '1 hour') returning id into v3;
  select * into r from prendre_publication();
  if r.id <> v1 or r.publication_status <> 'en_publication' then raise exception 'ÉCHEC : publication validée non prise'; end if;
  select * into r from prendre_publication();
  if r.id <> v2 or r.publication_status <> 'brouillon_en_cours' then raise exception 'ÉCHEC : secours brouillon non pris'; end if;
  if exists (select 1 from prendre_publication()) then raise exception 'ÉCHEC : publication future prise trop tôt'; end if;
end $$;
\echo TESTS SERIES OK
