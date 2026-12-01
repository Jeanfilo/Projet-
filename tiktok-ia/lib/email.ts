// Emails transactionnels via Resend. Sans clé, on écrit dans les logs : l'appli marche quand même.
import type { SupabaseClient } from "@supabase/supabase-js";

export async function prevenir(db: SupabaseClient, userId: string, sujet: string, texte: string, lien?: string) {
  try {
    const { data } = await db.auth.admin.getUserById(userId);
    const to = data.user?.email;
    if (!to || !process.env.RESEND_API_KEY) return console.log("email non envoyé", userId, sujet);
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
    if (!r.ok) console.error("email", r.status, await r.text());
  } catch (e) {
    console.error("email", e); // un email raté ne doit jamais bloquer le worker
  }
}
