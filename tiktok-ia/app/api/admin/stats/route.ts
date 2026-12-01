// Chiffres du tableau de bord : réservés aux emails de ADMIN_EMAILS.
import { estAdmin, statsAdmin } from "@/lib/admin";
import { api } from "@/lib/api";
import { admin, stripe } from "@/lib/stripe";

export const GET = api(async (_req, user) =>
  estAdmin(user.email) ? statsAdmin(admin(), stripe()) : Response.json({ erreur: "Réservé à l'administrateur." }, { status: 403 }));
