import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl, auth: session } = req;
  const isLoggedIn = !!session;
  const isAdmin = session?.user?.role === "ADMIN";

  // Protect admin routes
  if (nextUrl.pathname.startsWith("/admin")) {
    // Allow admin login page
    if (nextUrl.pathname === "/admin/login") {
      if (isAdmin) return NextResponse.redirect(new URL("/admin/dashboard", nextUrl));
      return NextResponse.next();
    }
    if (!isAdmin) {
      return NextResponse.redirect(new URL("/admin/login", nextUrl));
    }
    return NextResponse.next();
  }

  // Protect customer routes
  if (nextUrl.pathname.startsWith("/my-orders") || nextUrl.pathname.startsWith("/checkout")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL(`/login?callbackUrl=${nextUrl.pathname}`, nextUrl));
    }
  }

  // Redirect logged-in customers away from login/register
  if (nextUrl.pathname === "/login" || nextUrl.pathname === "/register") {
    if (isLoggedIn && !isAdmin) {
      return NextResponse.redirect(new URL("/", nextUrl));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images).*)"],
};
