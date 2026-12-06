import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, verifySession } from "@/lib/jwt";

/**
 * Protection des routes /dashboard/* :
 * - Non connecté  -> redirection vers /login (avec paramètre next)
 * - Connecté sur /login ou /register -> redirection vers /dashboard
 * - /dashboard/admin réservé au rôle ADMIN
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifySession(token) : null;

  const isDashboard = pathname.startsWith("/dashboard");
  const isAdminArea = pathname.startsWith("/dashboard/admin");
  const isAuthPage = pathname === "/login" || pathname === "/register";

  if (isDashboard && !session) {
    const loginUrl = new URL("/login", request.url);
    // Conserve la query (ex. /dashboard/wallets?plan=STARTER) pour reprendre le flux.
    loginUrl.searchParams.set("next", pathname + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  if (isAdminArea && session?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (isAuthPage && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
