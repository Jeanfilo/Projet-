-- Abonnements Stripe et quota mensuel. À coller dans Supabase → SQL Editor → Run, APRÈS schema.sql.

-- Une ligne par utilisateur, écrite uniquement par le webhook Stripe (clé service_role).
create table public.abonnements (
  user_id uuid primary key references auth.users on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text,
  plan text,
  quota int not null default 0,                -- vidéos par période de facturation
  status text not null,                        -- statut Stripe : active, trialing, past_due, unpaid, canceled…
  periode_debut timestamptz not null,
  periode_fin timestamptz not null,
  annulation_le timestamptz,                   -- rempli si l'utilisateur a annulé (fin à cette date)
  updated_at timestamptz not null default now()
);
alter table public.abonnements enable row level security;
create policy "lire mon abonnement" on public.abonnements for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.abonnements from anon, authenticated;

-- Contrôle à chaque nouvelle vidéo : abonnement actif, quota du mois, puis 5 par 24 h (anti-abus).
create or replace function public.limite_videos() returns trigger
language plpgsql security definer set search_path = '' as $$
declare ab public.abonnements;
begin
  -- Verrou par utilisateur : deux clics simultanés ne passent pas tous les deux.
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));
  select * into ab from public.abonnements where user_id = new.user_id;
  if not found or ab.status not in ('active', 'trialing') then
    raise exception '%', case when ab.status in ('past_due', 'unpaid')
      then 'Paiement échoué : mets à jour ta carte dans Facturation.'
      else 'Choisis une formule dans Facturation pour générer des vidéos.' end;
  end if;
  -- Les vidéos en échec ne comptent pas : l'utilisateur n'a rien reçu.
  if (select count(*) from public.videos
      where user_id = new.user_id and status <> 'erreur' and created_at >= ab.periode_debut) >= ab.quota then
    raise exception 'Quota atteint : % vidéos sur cette période. Passe à la formule supérieure dans Facturation.', ab.quota;
  end if;
  if (select count(*) from public.videos
      where user_id = new.user_id and created_at > now() - interval '24 hours') >= 5 then
    raise exception 'Limite atteinte : 5 vidéos par 24 h. Réessaie plus tard.';
  end if;
  return new;
end $$;
