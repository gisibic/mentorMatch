import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

const COOKIE = "mentormatch_session";
const DAYS = 7;
export type Role = "MENTEE" | "MENTOR" | "ADMIN";
function key() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32 || secret.includes("GENERATE_A_NEW_SECRET")) throw new Error("Set a random AUTH_SECRET of 32+ characters in .env");
  return new TextEncoder().encode(secret);
}
export async function setSession(userId: string) {
  const value = await new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject(userId).setIssuedAt().setExpirationTime(`${DAYS}d`).sign(key());
  (await cookies()).set(COOKIE, value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DAYS * 86400 });
}
export async function clearSession() { (await cookies()).delete(COOKIE); }
export async function currentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (!payload.sub) return null;
    const user = await prisma.user.findUnique({ where: { id: payload.sub }, select: { id: true, email: true, fullName: true, role: true, status: true, mentor: { select: { approvalStatus: true } } } });
    return user?.status === "ACTIVE" ? user : null;
  } catch { return null; }
}
export async function requireRole(role: Role) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== role) redirect(user.role === "ADMIN" ? "/admin/dashboard" : user.role === "MENTOR" ? "/mentor/dashboard" : "/mentee/dashboard");
  return user;
}
