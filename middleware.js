import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const COOKIE_NAME = "bp_token"; 
const JWT_SECRET = process.env.JWT_SECRET;

export function middleware(req) {
  const { pathname } = req.nextUrl;

  // Protect app routes (everything under these paths)
  const isProtected =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/daily") ||
    pathname.startsWith("/chat");

  if (!isProtected) return NextResponse.next();

  const token = req.cookies.get(COOKIE_NAME)?.value;

  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  try {
    jwt.verify(token, JWT_SECRET);
    return NextResponse.next();
  } catch {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
}

export const config = {
  matcher: ["/dashboard/:path*", "/daily/:path*", "/chat/:path*"],
};