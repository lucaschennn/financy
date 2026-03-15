import { auth } from "@/auth";

export default auth;

export const config = {
  // Protect all routes except the sign-in page and NextAuth API endpoints.
  matcher: ["/((?!signin|api/auth|_next/static|_next/image|favicon.ico).*)"],
};
