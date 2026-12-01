// Lance un Postgres jetable et vérifie supabase/schema.sql (sécurité, limite, file d'attente).
// Ignoré si Postgres n'est pas installé (ex. dans l'image Docker).
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

const bin = process.env.PG_BIN ?? "/usr/lib/postgresql/16/bin";
const root = path.resolve(import.meta.dirname, "..");

test("schéma Supabase", { skip: !existsSync(`${bin}/initdb`) && "Postgres absent", timeout: 60_000 }, () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "pgtest-"));
  chmodSync(dir, 0o777);
  // Postgres refuse de tourner en root : on passe par l'utilisateur « postgres ».
  const as = (cmd: string, args: string[]) =>
    execFileSync(process.getuid?.() === 0 ? "runuser" : cmd, process.getuid?.() === 0 ? ["-u", "postgres", "--", cmd, ...args] : args, { encoding: "utf8" });
  const data = path.join(dir, "data");
  as(`${bin}/initdb`, ["-D", data, "-A", "trust", "-U", "postgres"]);
  as(`${bin}/pg_ctl`, ["-D", data, "-l", path.join(dir, "log"), "-o", `-k ${dir} -c listen_addresses=''`, "-w", "start"]);
  try {
    const psql = (file: string) => as("psql", ["-h", dir, "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-q", "-f", file]);
    psql(path.join(root, "supabase/test/stubs.sql"));
    psql(path.join(root, "supabase/schema.sql"));
    psql(path.join(root, "supabase/002-abonnements.sql"));
    psql(path.join(root, "supabase/003-series-tiktok.sql"));
    psql(path.join(root, "supabase/004-sante-abus.sql"));
    psql(path.join(root, "supabase/005-qualite.sql"));
    psql(path.join(root, "supabase/006-stats-admin.sql"));
    const out = psql(path.join(root, "supabase/test/checks.sql")) + psql(path.join(root, "supabase/test/abonnements-checks.sql"))
      + psql(path.join(root, "supabase/test/series-checks.sql"))
      + psql(path.join(root, "supabase/test/sante-checks.sql"))
      + psql(path.join(root, "supabase/test/qualite-checks.sql"))
      + psql(path.join(root, "supabase/test/stats-checks.sql"));
    if (!out.includes("TOUS LES TESTS SQL PASSENT") || !out.includes("TESTS ABONNEMENTS OK") || !out.includes("TESTS SERIES OK") || !out.includes("TESTS SANTE OK") || !out.includes("TESTS QUALITE OK") || !out.includes("TESTS STATS OK")) throw new Error(out);
  } finally {
    as(`${bin}/pg_ctl`, ["-D", data, "-m", "immediate", "stop"]);
  }
});
