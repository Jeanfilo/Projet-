// Garde la session Supabase à jour et applique les règles d'accès de lib/routes.ts.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { decider } from "@/lib/routes";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookies, headers) {
        cookies.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  const d = decider(request.nextUrl.pathname, request.nextUrl.search, !!user);
  if (d?.refuser) return NextResponse.json({ erreur: "Connecte-toi d'abord." }, { status: 401 });
  if (d?.rediriger) return NextResponse.redirect(new URL(d.rediriger, request.url));
  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt).*)"] };
