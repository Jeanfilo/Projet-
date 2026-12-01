// Retour du lien email ou de Google : on échange le code contre une session.
import { NextResponse } from "next/server";
import { clientServeur } from "@/lib/supabase-server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (code) {
    const { error } = await (await clientServeur()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/", url));
  }
  return NextResponse.redirect(new URL("/login?erreur=1", url));
}
