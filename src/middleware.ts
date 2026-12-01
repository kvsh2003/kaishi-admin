import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.ADMIN_JWT_SECRET || "kaishi_admin_secret_super_key_2026"
);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Redirect already-logged-in users away from /login straight to /systems
  if (pathname === "/login" || pathname.startsWith("/login/")) {
    const token = request.cookies.get("admin_token")?.value;
    if (token) {
      try {
        await jwtVerify(token, JWT_SECRET);
        return NextResponse.redirect(new URL("/systems", request.url));
      } catch {
        const res = NextResponse.next();
        res.cookies.delete("admin_token");
        return res;
      }
    }
    return NextResponse.next();
  }

  // Protect /systems, /dashboard, /language-academy and internal /api endpoints except /api/auth/login, /api/auth/verify-otp, and public /api/vacancies
  const isPublicApi =
    pathname.startsWith("/api/auth/login") ||
    pathname.startsWith("/api/auth/verify-otp") ||
    (pathname.startsWith("/api/vacancies") && request.method === "GET");

  if (
    pathname.startsWith("/systems") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/kaishi-innovations") ||
    pathname.startsWith("/language-academy") ||
    pathname.startsWith("/kaishi-language-academy") ||
    pathname.startsWith("/add-admin") ||
    (pathname.startsWith("/api") && !isPublicApi)
    (pathname.startsWith("/api") && !isPublicApi)
    (pathname.startsWith("/api") && !isPublicApi)
    (pathname.startsWith("/api") && !isPublicApi)
    (pathname.startsWith("/api") && !isPublicApi)
    (pathname.startsWith("/api") && !isPublicApi)
    (pathname.startsWith("/api") && !isPublicApi)
    (pathname.startsWith("/api") && !isPublicApi)
    (pathname.startsWith("/api") && !isPublicApi)
    (pathname.startsWith("/api") && !isPublicApi)
    (pathname.startsWith("/api") && !isPublicApi)
  ) {
    const token = request.cookies.get("admin_token")?.value;

    if (!token) {
      if (pathname.startsWith("/api")) {
        return NextResponse.json(
          { success: false, message: "Unauthorized. Token expired or missing." },
          { status: 401 }
        );
      }
      return NextResponse.redirect(new URL("/login", request.url));
    }

    try {
      await jwtVerify(token, JWT_SECRET);
    } catch (err) {
      // Token is invalid or expired -> Clear cookie and redirect/reject
      const response = pathname.startsWith("/api")
        ? NextResponse.json(
            { success: false, message: "Session expired. Please login again." },
            { status: 401 }
          )
        : NextResponse.redirect(new URL("/login", request.url));

      response.cookies.delete("admin_token");
      return response;
    }
  }

  return NextResponse.next();
}



export const config = {
  matcher: [
    "/systems/:path*",
    "/dashboard/:path*",
    "/kaishi-innovations/:path*",
    "/language-academy/:path*",
    "/kaishi-language-academy/:path*",
    "/add-admin/:path*",
    "/login",
    "/api/:path*",
  ],
};
