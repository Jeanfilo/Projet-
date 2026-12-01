// Emails transactionnels via Resend. Sans clé, on écrit dans les logs : l'appli marche quand même.
import type { SupabaseClient } from "@supabase/supabase-js";
import { log } from "./log.ts";

export async function prevenir(db: SupabaseClient, userId: string, sujet: string, texte: string, lien?: string) {
  try {
    const { data } = await db.auth.admin.getUserById(userId);
    const to = data.user?.email;
    if (!to || !process.env.RESEND_API_KEY) return log("warn", "email_non_envoye", { user: userId, sujet, raison: to ? "pas de clé Resend" : "email inconnu" });
    const url = lien ? `${process.env.SITE_URL}${lien}` : null;
    const echap = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || "Vidéos TikTok IA <onboarding@resend.dev>",
        to: [to],
        subject: sujet,
        text: url ? `${texte}\n\n${url}` : texte,
        html: `<p>${echap(texte)}</p>${url ? `<p><a href="${echap(url)}">Ouvrir</a></p>` : ""}`,
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!r.ok) log("error", "email", { user: userId, statut: r.status, reponse: (await r.text()).slice(0, 300) });
    else log("info", "email_envoye", { user: userId, sujet });
  } catch (e) {
    log("error", "email", { user: userId, erreur: e }); // un email raté ne doit jamais bloquer le worker
  }
}
