// Retour du lien email ou de Google : on échange le code contre une session, puis on renvoie là où l'utilisateur allait.
import { NextResponse } from "next/server";
import { retourSur } from "@/lib/routes";
import { clientServeur } from "@/lib/supabase-server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (code) {
    const { error } = await (await clientServeur()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(retourSur(url.searchParams.get("suivant")), url));
  }
  return NextResponse.redirect(new URL("/login?erreur=1", url));
}
