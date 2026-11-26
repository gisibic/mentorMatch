import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSession } from "@/lib/auth";
import { parseAvatar } from "@/lib/avatar";
import { ELIGIBLE_ENGLISH_LEVELS } from "@/lib/onboarding-options";
const schema = z.object({ fullName: z.string().trim().min(2).max(120), email: z.email().max(255).transform(v => v.toLowerCase().trim()), password: z.string().min(8).max(72), role: z.enum(["MENTEE", "MENTOR"]), englishLevel: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]).optional() });
export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    let raw: Record<string, unknown>;
    let avatarDataUrl: string | null = null;
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      raw = Object.fromEntries([...form.entries()].filter(([key]) => key !== "avatar"));
      try { avatarDataUrl = await parseAvatar(form.get("avatar")); }
      catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Ảnh không hợp lệ." }, { status: 400 }); }
    } else {
      raw = await request.json();
    }
    const data = schema.safeParse(raw);
    if (!data.success) return NextResponse.json({ error: "Thông tin đăng ký chưa hợp lệ. Mật khẩu chỉ cần từ 8 đến 72 ký tự, không yêu cầu chữ hoa, số hoặc ký tự đặc biệt." }, { status: 400 });
    const { email, password, fullName, role, englishLevel } = data.data;
    if (role === "MENTOR" && !(ELIGIBLE_ENGLISH_LEVELS as readonly string[]).includes(englishLevel ?? "")) return NextResponse.json({error:"Mentor cần tự khai trình độ tiếng Anh từ B2 trở lên để gửi hồ sơ xét duyệt."},{status:400});
    const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (exists) return NextResponse.json({ error: "Email đã được sử dụng." }, { status: 409 });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({ data: { email, fullName, role, passwordHash, avatarDataUrl, ...(role === "MENTEE" ? { mentee: { create: {} } } : { mentor: { create: {} } }) }, select: { id: true, role: true } });
    await setSession(user.id);
    return NextResponse.json({ ok: true, redirectTo: role === "MENTOR" ? "/mentor/onboarding" : "/mentee/onboarding" }, { status: 201 });
  } catch (error) {
    console.error("Registration error", error);
    return NextResponse.json({ error: "Không thể tạo tài khoản. Vui lòng thử lại." }, { status: 500 });
  }
}
