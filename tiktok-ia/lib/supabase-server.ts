// Client Supabase côté serveur, avec la session de l'utilisateur (cookies).
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function clientServeur() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => list.forEach(({ name, value, options }) => store.set(name, value, options)),
    },
  });
}

export async function utilisateur() {
  const { data } = await (await clientServeur()).auth.getUser();
  return data.user;
}
