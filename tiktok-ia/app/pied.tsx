import { ENTREPRISE } from "@/lib/legal";

export default function Pied() {
  return (
    <footer className="pied">
      <nav>
        <a href="/mentions-legales">Mentions légales</a>
        <a href="/cgv">CGV</a>
        <a href="/confidentialite">Confidentialité</a>
      </nav>
      <p>© 2026 {ENTREPRISE.produit}</p>
    </footer>
  );
}
