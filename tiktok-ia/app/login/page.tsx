"use client";
import { useEffect, useState } from "react";
import { retourSur } from "@/lib/routes";
import { supabase } from "@/lib/supabase";

// Inscription et connexion, c'est le même écran : pas de mot de passe, un lien par email ou Google.
export default function Login() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [envoye, setEnvoye] = useState(false);
  useEffect(() => {
    if (location.search.includes("erreur")) setMsg("La connexion a échoué ou le lien a expiré, réessaie.");
  }, []);
  const retour = () => {
    const suivant = retourSur(new URLSearchParams(location.search).get("suivant"));
    return `${location.origin}/auth/callback?suivant=${encodeURIComponent(suivant)}`;
  };

  async function lien(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase().auth.signInWithOtp({ email, options: { emailRedirectTo: retour() } });
    if (error) return setMsg(error.status === 429 ? "Trop de demandes : attends quelques minutes." : `Erreur : ${error.message}`);
    setEnvoye(true);
    setMsg("");
  }

  return (
    <main>
      <a href="/" className="retour">← Accueil</a>
      <h1>Crée ton compte</h1>
      <p className="petit">Ou connecte-toi si tu en as déjà un. Pas de mot de passe : un lien par email suffit.</p>
      {envoye ? (
        <p className="hint" role="status">📬 C'est envoyé à <strong>{email}</strong>. Ouvre le lien reçu, dans ce même navigateur.</p>
      ) : (
        <>
          <button onClick={() => supabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo: retour() } })}>
            Continuer avec Google
          </button>
          <form onSubmit={lien}>
            <input type="email" required placeholder="ton@email.fr" value={email} onChange={(e) => setEmail(e.target.value)}
              autoComplete="email" aria-label="Email" />
            <button className="go" type="submit">Recevoir mon lien</button>
          </form>
        </>
      )}
      {msg && <p className="hint" role="alert">{msg}</p>}
      <p className="petit">
        En continuant, tu acceptes les <a href="/cgv">conditions générales</a> et la{" "}
        <a href="/confidentialite">politique de confidentialité</a>.
      </p>
    </main>
  );
}
