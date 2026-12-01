// RGPD : toutes mes données en un fichier JSON.
import { api } from "@/lib/api";
import { exporter } from "@/lib/compte";
import { admin } from "@/lib/stripe";

export const GET = api(async (_req, user) =>
  new Response(JSON.stringify(await exporter(admin(), user), null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": 'attachment; filename="mes-donnees.json"', "Cache-Control": "no-store" },
  }));
