-- Vérifie la limite de séries, la table de santé, et que TOUTES les tables publiques sont protégées par RLS.
\set ON_ERROR_STOP on
reset role;
do $$ begin
  if exists (select 1 from pg_tables where schemaname = 'public' and not rowsecurity) then
    raise exception 'ÉCHEC : table sans RLS : %', (select string_agg(tablename, ', ') from pg_tables where schemaname = 'public' and not rowsecurity);
  end if;
end $$;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000f2'; -- 1 série existante (series-checks.sql)
insert into series (niche, heure) values ('faits', '08:00'), ('faits', '09:00'), ('faits', '10:00'), ('faits', '11:00');
do $$ begin
  insert into series (niche, heure) values ('faits', '12:00');
  raise exception 'ÉCHEC : 6e série acceptée';
exception when raise_exception then
  if sqlerrm not like 'Maximum 5 séries%' then raise; end if;
end $$;
do $$ begin
  perform * from sante;
  raise exception 'ÉCHEC : table sante lisible par un utilisateur';
exception when insufficient_privilege then null; end $$;
\echo TESTS SANTE OK
