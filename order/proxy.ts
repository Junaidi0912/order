import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = NextResponse.next();

  // ── Proteksi /admin/dashboard pakai Supabase Auth ──
  if (pathname.startsWith("/admin/dashboard")) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  // ── Proteksi /pesanan pakai cookie penjual ──
  if (pathname === "/pesanan") {
    const penjualSession = request.cookies.get("penjual_session");
    if (!penjualSession || penjualSession.value !== "true") {
      return NextResponse.redirect(new URL("/pesanan/login", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/admin/dashboard/:path*", "/pesanan"],
};