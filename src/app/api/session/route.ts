import { getSessionUser } from "@/server/auth/session";

/** Tells the public site whether the visitor is signed in to the admin area (for the footer login/logout button). */
export async function GET() {
  const user = await getSessionUser();
  return Response.json(
    { signedIn: Boolean(user) },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
