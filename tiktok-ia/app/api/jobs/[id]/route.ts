import { jobs } from "@/lib/pipeline";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const job = jobs.get((await params).id);
  return job ? Response.json(job) : Response.json({ erreur: "Introuvable" }, { status: 404 });
}
