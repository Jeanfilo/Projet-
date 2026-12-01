// Infos du compte TikTok à afficher sur l'écran de validation (pseudo, visibilités possibles, interactions).
import { api } from "@/lib/api";
import { admin } from "@/lib/stripe";
import { AUDITE, createur, jeton } from "@/lib/tiktok";

export const GET = api(async (_req, user) => ({ createur: await createur(await jeton(admin(), user.id)), audite: AUDITE() }));
