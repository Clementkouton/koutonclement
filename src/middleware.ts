import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, verifySession } from "@/lib/jwt";
import { ADMIN_AREA_RULES, can, type Role } from "@/lib/rbac";

/**
 * Protection des routes :
 * - /dashboard/*     -> connexion obligatoire (redirect /login avec next)
 * - /dashboard/admin/* -> RBAC par préfixe (lib/rbac.ts) : le rôle du JWT
 *   est vérifié ici (Edge), puis RE-vérifié en base par requirePageRole
 *   dans chaque page serveur (défense en profondeur, suspension incluse).
 * - /login, /register -> redirection vers /dashboard si déjà connecté.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifySession(token) : null;

  const isDashboard = pathname.startsWith("/dashboard");
  const isAuthPage = pathname === "/login" || pathname === "/register";

  if (isDashboard && !session) {
    const loginUrl = new URL("/login", request.url);
    // Conserve la query (ex. /dashboard/wallets?plan=STARTER) pour reprendre le flux.
    loginUrl.searchParams.set("next", pathname + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  // Zone admin : la règle la plus spécifique (préfixe le plus long) gagne.
  if (session && pathname.startsWith("/dashboard/admin")) {
    const rule = [...ADMIN_AREA_RULES]
      .sort((a, b) => b.prefix.length - a.prefix.length)
      .find((r) => pathname.startsWith(r.prefix));

    if (rule && !can(session.role as Role, rule.capability)) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  if (isAuthPage && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
