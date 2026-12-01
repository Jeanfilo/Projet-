// Chiffre les jetons TikTok avant de les écrire en base (AES-256-GCM). Clé : TOKENS_KEY, 32 octets en base64.
// Générer une clé : node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

function cle() {
  const k = Buffer.from(process.env.TOKENS_KEY ?? "", "base64");
  if (k.length !== 32) throw new Error("TOKENS_KEY manquante ou invalide (32 octets en base64 attendus).");
  return k;
}

export function chiffrer(texte: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", cle(), iv);
  const donnees = Buffer.concat([c.update(texte, "utf8"), c.final()]);
  return `v1:${iv.toString("base64")}:${c.getAuthTag().toString("base64")}:${donnees.toString("base64")}`;
}

export function dechiffrer(valeur: string) {
  const [v, iv, tag, donnees] = valeur.split(":");
  if (v !== "v1" || !donnees) throw new Error("Jeton chiffré illisible.");
  const d = createDecipheriv("aes-256-gcm", cle(), Buffer.from(iv, "base64"));
  d.setAuthTag(Buffer.from(tag, "base64")); // refuse toute valeur modifiée
  return Buffer.concat([d.update(Buffer.from(donnees, "base64")), d.final()]).toString("utf8");
}
