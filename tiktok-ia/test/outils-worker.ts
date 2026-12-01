// Lance le vrai worker avec les fausses API (fake-apis.ts) jusqu'à ce que sa sortie contienne `fin`.
import { spawn } from "node:child_process";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

export function worker(env: Record<string, string>, fin: RegExp, delai = 60_000): Promise<string> {
  return new Promise((resolve, reject) => {
    const p = spawn("node", ["--import", "./test/fake-apis.ts", "worker.ts"], {
      cwd: root,
      env: { ...process.env, NEXT_PUBLIC_SUPABASE_URL: "https://projet.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service",
        ANTHROPIC_API_KEY: "t", ELEVENLABS_API_KEY: "t", FAL_KEY: "t", RESEND_API_KEY: "re_test", SITE_URL: "https://site.fr", TOKENS_KEY: Buffer.alloc(32, 1).toString("base64"), ...env },
    });
    let out = "";
    const t = setTimeout(() => { p.kill(); reject(new Error(`Délai dépassé :\n${out}`)); }, delai);
    const lire = (d: Buffer) => {
      out += d;
      if (fin.test(out)) { clearTimeout(t); p.kill(); resolve(out); }
    };
    p.stdout.on("data", lire);
    p.stderr.on("data", lire);
  });
}
