-- Suivi de santé et limites anti-abus. À coller dans Supabase → SQL Editor → Run, APRÈS 003-series-tiktok.sql.

-- Battement du worker : mis à jour toutes les 20 s, lu par /api/sante (surveillance externe).
create table public.sante (
  id int primary key default 1 check (id = 1),
  worker_vu_le timestamptz not null
);
alter table public.sante enable row level security; -- aucune politique : seul le serveur (service_role) y accède
revoke all on public.sante from anon, authenticated;

-- Au plus 5 séries par utilisateur : borne les vidéos programmées et les emails envoyés.
create function public.limite_series() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('series' || new.user_id::text));
  if (select count(*) from public.series where user_id = new.user_id) >= 5 then
    raise exception 'Maximum 5 séries par compte.';
  end if;
  return new;
end $$;
create trigger limite_series before insert on public.series for each row execute function public.limite_series();
