import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

// List path yang tidak perlu login
const publicPaths = ["/login", "/api", "/_next", "/favicon.ico"];

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Izinkan akses ke file statis dan public path
  if (
    publicPaths.some((path) => pathname.startsWith(path)) ||
    pathname === "/"
  ) {
    return NextResponse.next();
  }

  // 1. Ambil token dari cookie
  const token = request.cookies.get("auth_token")?.value;

  if (!token) {
    // Belum login, arahkan ke halaman login
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    // 2. Verifikasi Token JWT
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    const role = payload.role.toLowerCase(); // 'owner', 'tentor', atau 'parent'

    // 3. RBAC (Role-Based Access Control)
    // Cegah user mengakses dashboard role lain
    if (pathname.startsWith("/owner") && role !== "owner") {
      return NextResponse.redirect(new URL(`/${role}`, request.url));
    }
    
    if (pathname.startsWith("/tentor") && role !== "tentor") {
      return NextResponse.redirect(new URL(`/${role}`, request.url));
    }
    
    if (pathname.startsWith("/parent") && role !== "parent") {
      return NextResponse.redirect(new URL(`/${role}`, request.url));
    }

    // Jika aman, lanjutkan request
    const response = NextResponse.next();
    
    // Opsional: Bawa data user ke header untuk dibaca di server components
    response.headers.set("x-user-id", payload.id);
    response.headers.set("x-user-role", payload.role);
    
    return response;

  } catch (error) {
    // Token tidak valid atau kadaluarsa, hapus cookie dan redirect ke login
    console.error("JWT Verification failed:", error);
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("auth_token");
    return response;
  }
}

export const config = {
  matcher: [
    // Jalankan middleware untuk semua path KECUALI yang ada di array ini
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
