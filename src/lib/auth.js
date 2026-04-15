import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export const COOKIE_NAME = "bp_token";
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";

export async function setAuthCookie(userId) {
  const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: "30d" });

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return token;
}

export async function clearAuthCookie() {
  const store = await cookies();
  store.set(COOKIE_NAME, "", { path: "/", maxAge: 0 });
}

export async function getUserId() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return payload.userId || null;
  } catch {
    return null;
  }
}