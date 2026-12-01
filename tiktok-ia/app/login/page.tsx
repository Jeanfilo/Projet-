"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (location.search.includes("erreur")) setMsg("La connexion a échoué, réessaie.");
  }, []);
  const retour = () => `${location.origin}/auth/callback`;

  async function lien(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase().auth.signInWithOtp({ email, options: { emailRedirectTo: retour() } });
    setMsg(error ? `Erreur : ${error.message}` : "C'est envoyé ! Ouvre le lien reçu par email, dans ce même navigateur.");
  }

  return (
    <main>
      <h1>Vidéos TikTok IA</h1>
      <button onClick={() => supabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo: retour() } })}>
        Continuer avec Google
      </button>
      <form onSubmit={lien}>
        <input type="email" required placeholder="ton@email.fr" value={email} onChange={(e) => setEmail(e.target.value)}
          autoComplete="email" aria-label="Email" />
        <button className="go" type="submit">Recevoir un lien de connexion</button>
      </form>
      {msg && <p className="hint">{msg}</p>}
    </main>
  );
}
