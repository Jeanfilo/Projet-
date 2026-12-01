// Bouton « Connecter TikTok » : on part chez TikTok avec un jeton anti-falsification (state) gardé en cookie.
import { NextResponse } from "next/server";
import { urlAutorisation } from "@/lib/tiktok";

export async function GET() {
  const state = crypto.randomUUID();
  const r = NextResponse.redirect(urlAutorisation(state));
  r.cookies.set("tiktok_state", state, { httpOnly: true, secure: true, sameSite: "lax", maxAge: 600, path: "/" });
  return r;
}
