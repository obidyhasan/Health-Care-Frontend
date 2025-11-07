import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { userInterface } from "./types/userTypes";
import { jwtDecode } from "jwt-decode";

const roleBasedRouter = {
  ADMIN: ["/admin/dashboard"],
  DOCTOR: ["/doctor/dashboard"],
  PATIENT: ["/patient/dashboard"],
};

const authRoutes = ["/login", "/register", "/forgot-password"];

export async function proxy(request: NextRequest) {
  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  const { pathname } = request.nextUrl;

  if (!accessToken && !refreshToken && !authRoutes.includes(pathname)) {
    return NextResponse.redirect(
      new URL(`/login?redirect=${pathname}`, request.url)
    );
  }

  let user: userInterface | null = null;

  if (accessToken) {
    try {
      user = jwtDecode(accessToken);
    } catch (error) {
      console.log("Error decoding access token: ", error);
      return NextResponse.redirect(
        new URL(`/login?redirect=${pathname}`, request.url)
      );
    }
  }

  if (!user && refreshToken) {
    try {
      const refreshRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh-token`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `refreshToken=${refreshToken}`,
          },
        }
      );

      console.log(refreshRes);

      if (refreshRes.ok) {
        const newAccessToken = request.cookies.get("accessToken")?.value;
        console.log(newAccessToken);
        user = jwtDecode(newAccessToken as string);
        return NextResponse.next();
      } else {
        const response = NextResponse.redirect(
          new URL(`/login?redirect=${pathname}`, request.url)
        );
        response.cookies.delete("accessToken");
        response.cookies.delete("refreshToken");
        return response;
      }
    } catch (error) {
      console.log("Error refreshing token: ", error);
      const response = NextResponse.redirect(
        new URL(`/login?redirect=${pathname}`, request.url)
      );
      response.cookies.delete("accessToken");
      response.cookies.delete("refreshToken");
      return response;
    }
  }

  if (user) {
    const allowedRouter = user ? roleBasedRouter[user.role] : [];
    if (
      allowedRouter &&
      allowedRouter.some((route) => pathname.startsWith(route))
    ) {
      return NextResponse.next();
    } else {
      return NextResponse.redirect(new URL(`/unauthorized`, request.url));
    }
  }

  if (user && authRoutes.includes(pathname)) {
    return NextResponse.redirect(new URL("/"));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/dashboard/:path*",
    "/login",
    "/register",
    "/forgot-password",
  ],
};
