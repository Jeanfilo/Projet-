// Client Supabase côté navigateur : la sécurité (RLS) garantit que chacun ne voit que ses données.
import { createBrowserClient } from "@supabase/ssr";

export const supabase = () =>
  createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
