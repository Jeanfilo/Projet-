import { randomUUID } from "node:crypto";
import { NICHES, type NicheId } from "@/lib/niches";
import { jobs, runJob, type Job } from "@/lib/pipeline";

export async function POST(req: Request) {
  const { niche } = (await req.json().catch(() => ({}))) as { niche?: string };
  if (!niche || !(niche in NICHES)) return Response.json({ erreur: "Niche inconnue" }, { status: 400 });
  const job: Job = { id: randomUUID(), niche: niche as NicheId, status: "en_cours", etape: "Démarrage…" };
  jobs.set(job.id, job);
  void runJob(job); // tourne en fond : la page interroge l'avancement toutes les 2 s
  return Response.json({ id: job.id });
}
