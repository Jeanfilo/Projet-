-- Vérifie stats_admin() : chiffres justes et inaccessible aux utilisateurs (lancé en dernier).
\set ON_ERROR_STOP on
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000d1';
do $$ begin
  perform stats_admin();
  raise exception 'ÉCHEC : stats admin lisibles par un utilisateur';
exception when insufficient_privilege then null; end $$;
do $$ begin
  update videos set vues = 999999;
  raise exception 'ÉCHEC : un utilisateur a modifié ses vues';
exception when insufficient_privilege then null; end $$;

reset role;
set role service_role;
select stats_admin() is not null as service_role_peut_lire \gset
reset role;
do $$
declare s jsonb; attendu numeric;
begin
  s := stats_admin();
  if (s->>'utilisateurs')::int <> (select count(*) from auth.users) then raise exception 'ÉCHEC : utilisateurs %', s->'utilisateurs'; end if;
  select coalesce(sum(cout_total_usd), 0) into attendu from videos where created_at > now() - interval '30 days';
  if (s->>'cout_30j_usd')::numeric <> attendu then raise exception 'ÉCHEC : coût %', s->'cout_30j_usd'; end if;
  if jsonb_array_length(s->'par_jour') <> 30 then raise exception 'ÉCHEC : % jours au lieu de 30', jsonb_array_length(s->'par_jour'); end if;
  if (select sum((j->>'videos')::int) from jsonb_array_elements(s->'par_jour') j)
     <> (select count(*) from videos where created_at > now() - interval '30 days') then
    raise exception 'ÉCHEC : vidéos par jour ne collent pas au total';
  end if;
  if (s->'abonnes'->>'pro')::int <> (select count(*) from abonnements where plan = 'pro' and status = 'active') then
    raise exception 'ÉCHEC : abonnés pro %', s->'abonnes';
  end if;
  if (s->>'impayes')::int <> 1 then raise exception 'ÉCHEC : impayés %', s->'impayes'; end if; -- E (abonnements-checks)
end $$;
\echo TESTS STATS OK
