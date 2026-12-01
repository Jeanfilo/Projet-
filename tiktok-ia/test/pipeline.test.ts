import assert from "node:assert/strict";
import { test } from "node:test";
import { coutClaude, Definitive, HttpError, retry } from "../lib/pipeline.ts";

test("retry relance les erreurs passagères, pas les définitives", async () => {
  let n = 0;
  assert.equal(await retry(async () => (++n < 3 ? Promise.reject(new HttpError(503, "x")) : "ok"), 1), "ok");
  assert.equal(n, 3);

  n = 0;
  await assert.rejects(retry(async () => { n++; throw new HttpError(503, "toujours"); }, 1), /toujours/);
  assert.equal(n, 3); // abandon après 3 essais

  n = 0;
  await assert.rejects(retry(async () => { n++; throw new HttpError(400, "mauvaise requête"); }, 1));
  assert.equal(n, 1);
  n = 0;
  await assert.rejects(retry(async () => { n++; throw new Definitive("clé invalide"); }, 1));
  assert.equal(n, 1);

  n = 0;
  assert.equal(await retry(async () => (++n < 2 ? Promise.reject(new TypeError("fetch failed")) : "ok"), 1), "ok");
});

test("coût Claude, y compris avec repli sur un autre modèle", () => {
  const [c] = coutClaude("claude-opus-5-5", { input_tokens: 1000, output_tokens: 2000 });
  assert.ok(Math.abs(c.usd - (1000 * 4 + 2000 * 20) / 1e6) < 1e-12);

  const lignes = coutClaude("claude-opus-4-8", {
    input_tokens: 0, output_tokens: 0,
    iterations: [
      { type: "message", input_tokens: 1000, output_tokens: 100 },
      { type: "fallback_message", model: "claude-opus-4-8", input_tokens: 1000, output_tokens: 1000 },
    ],
  });
  assert.equal(lignes.length, 2);
  assert.ok(Math.abs(lignes[1].usd - (1000 * 5 + 1000 * 25) / 1e6) < 1e-12);
});
