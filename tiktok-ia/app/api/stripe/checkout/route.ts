import { api } from "@/lib/api";
import { checkout, origine } from "@/lib/stripe";

export const POST = api(async (req, user) => {
  const { plan } = (await req.json().catch(() => ({}))) as { plan?: string };
  return checkout(user, plan ?? "", origine(req));
});
