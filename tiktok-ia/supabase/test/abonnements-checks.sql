-- Vérifie les abonnements et le quota (lancé après checks.sql).
\set ON_ERROR_STOP on
reset role;
insert into auth.users values
  ('00000000-0000-0000-0000-00000000000c'), ('00000000-0000-0000-0000-00000000000d'), ('00000000-0000-0000-0000-00000000000e');
insert into abonnements (user_id, plan, quota, status, periode_debut, periode_fin) values
  ('00000000-0000-0000-0000-00000000000d', 'decouverte', 2, 'active', now() - interval '3 days', now() + interval '27 days'),
  ('00000000-0000-0000-0000-00000000000e', 'createur', 30, 'past_due', now() - interval '3 days', now() + interval '27 days');
-- Une vidéo de D d'avant la période en cours ne compte pas
insert into videos (user_id, niche, created_at) values ('00000000-0000-0000-0000-00000000000d', 'faits', now() - interval '5 days');

set role authenticated;
-- C sans abonnement : refusé
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
do $$ begin
  insert into videos (niche) values ('faits');
  raise exception 'ÉCHEC : vidéo sans abonnement';
exception when raise_exception then
  if sqlerrm not like 'Choisis une formule%' then raise; end if;
end $$;

-- E paiement échoué : refusé avec le bon message
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000e';
do $$ begin
  insert into videos (niche) values ('faits');
  raise exception 'ÉCHEC : vidéo malgré un paiement échoué';
exception when raise_exception then
  if sqlerrm not like 'Paiement échoué%' then raise; end if;
end $$;

-- D quota 2 : 2 passent, la 3e est refusée ; une vidéo en échec rend sa place
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
insert into videos (niche) values ('faits'), ('faits');
do $$ begin
  insert into videos (niche) values ('faits');
  raise exception 'ÉCHEC : quota dépassé';
exception when raise_exception then
  if sqlerrm not like 'Quota atteint : 2 vidéos%' then raise; end if;
end $$;
reset role;
update videos set status = 'erreur' where id = (
  select id from videos where user_id = '00000000-0000-0000-0000-00000000000d' order by created_at desc limit 1);
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
insert into videos (niche) values ('faits');

-- Personne ne peut s'offrir un abonnement ni lire celui des autres
do $$ begin
  insert into abonnements (user_id, plan, quota, status, periode_debut, periode_fin)
  values ('00000000-0000-0000-0000-00000000000d', 'pro', 999, 'active', now(), now() + interval '1 year');
  raise exception 'ÉCHEC : un utilisateur a créé son abonnement';
exception when insufficient_privilege then null; end $$;
do $$ begin
  update abonnements set quota = 999;
  raise exception 'ÉCHEC : un utilisateur a modifié son quota';
exception when insufficient_privilege then null; end $$;
do $$ begin
  if (select count(*) from abonnements) <> 1 then raise exception 'ÉCHEC : D voit d''autres abonnements'; end if;
end $$;
\echo TESTS ABONNEMENTS OK
