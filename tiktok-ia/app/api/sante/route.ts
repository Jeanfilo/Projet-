// Surveillance : à brancher sur un service gratuit (UptimeRobot, Better Stack) qui t'alerte si ce n'est pas 200.
// 503 si la base ne répond pas ou si le worker ne s'est pas signalé depuis 3 min.
import { admin } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export async function GET() {
  const { data, error } = await admin().from("sante").select("worker_vu_le").maybeSingle();
  const age = data ? Math.round((Date.now() - new Date(data.worker_vu_le).getTime()) / 1000) : null;
  const ok = !error && age !== null && age < 180;
  return Response.json({ ok, base: !error, worker_vu_il_y_a_s: age }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
