// Mot de passe sur tout le site : sinon n'importe qui avec l'URL dépense tes crédits API.
import { NextResponse, type NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  const password = process.env.APP_PASSWORD;
  if (!password) return new NextResponse("APP_PASSWORD n'est pas configuré", { status: 500 });
  const [scheme, encoded] = (req.headers.get("authorization") ?? "").split(" ");
  if (scheme === "Basic" && encoded) {
    const decoded = atob(encoded);
    if (decoded.slice(decoded.indexOf(":") + 1) === password) return NextResponse.next();
  }
  return new NextResponse("Mot de passe requis", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="TikTok IA"' },
  });
}
