import { NextResponse, type NextRequest } from "next/server";

/**
 * Fast redirect for visitors without a session cookie. The real session check
 * happens on the server in every admin page, action and route handler.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/prijava") return NextResponse.next();
  if (!request.cookies.has("mv_session")) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/prijava";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
