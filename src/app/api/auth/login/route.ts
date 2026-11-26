import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSession } from "@/lib/auth";
const schema = z.object({ email: z.email().transform(v => v.toLowerCase().trim()), password: z.string().min(1) });
export async function POST(request: Request) {
  try {
    const data = schema.safeParse(await request.json());
    if (!data.success) return NextResponse.json({ error: "Email hoặc mật khẩu không hợp lệ." }, { status: 400 });
    const user = await prisma.user.findUnique({ where: { email: data.data.email } });
    if (!user || !(await bcrypt.compare(data.data.password, user.passwordHash))) return NextResponse.json({ error: "Email hoặc mật khẩu không chính xác." }, { status: 401 });
    if (user.status !== "ACTIVE") return NextResponse.json({ error: "Tài khoản đã bị khóa." }, { status: 403 });
    await setSession(user.id);
    const hasMenteeIntake = user.role === "MENTEE"
      ? Boolean(await prisma.menteeIntake.findUnique({ where: { userId: user.id }, select: { id: true } }))
      : true;
    const redirectTo = user.role === "ADMIN" ? "/admin/dashboard" : user.role === "MENTOR" ? "/mentor/dashboard" : hasMenteeIntake ? "/mentee/dashboard" : "/mentee/onboarding";
    return NextResponse.json({ ok: true, redirectTo });
  } catch (error) {
    console.error("Login error", error);
    return NextResponse.json({ error: "Đăng nhập thất bại." }, { status: 500 });
  }
}
