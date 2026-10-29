import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSession } from "@/lib/auth";
const schema = z.object({ fullName: z.string().trim().min(2).max(120), email: z.email().max(255).transform(v => v.toLowerCase().trim()), password: z.string().min(8).max(72), role: z.enum(["MENTEE", "MENTOR"]) });
export async function POST(request: Request) {
  try {
    const data = schema.safeParse(await request.json());
    if (!data.success) return NextResponse.json({ error: "Thông tin đăng ký chưa hợp lệ (mật khẩu tối thiểu 8 ký tự)." }, { status: 400 });
    const { email, password, fullName, role } = data.data;
    const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (exists) return NextResponse.json({ error: "Email đã được sử dụng." }, { status: 409 });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({ data: { email, fullName, role, passwordHash, ...(role === "MENTEE" ? { mentee: { create: {} } } : { mentor: { create: {} } }) }, select: { id: true, role: true } });
    await setSession(user.id);
    return NextResponse.json({ ok: true, redirectTo: role === "MENTOR" ? "/mentor/dashboard" : "/mentee/dashboard" }, { status: 201 });
  } catch (error) {
    console.error("Registration error", error);
    return NextResponse.json({ error: "Không thể tạo tài khoản. Vui lòng thử lại." }, { status: 500 });
  }
}
