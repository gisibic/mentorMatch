import { connection, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Họ tên phải có ít nhất 2 ký tự.").max(120, "Họ tên tối đa 120 ký tự."),
});
const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Nhập mật khẩu hiện tại."),
  newPassword: z.string().min(8, "Mật khẩu mới phải có ít nhất 8 ký tự.").max(72, "Mật khẩu mới tối đa 72 ký tự."),
});

async function adminSession() {
  const user = await currentUser();
  return user?.role === "ADMIN" ? user : null;
}

export async function GET() {
  await connection();
  const admin = await adminSession();
  if (!admin) return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
  const user = await prisma.user.findUnique({ where: { id: admin.id }, select: { fullName: true, email: true, role: true, avatarDataUrl: true } });
  if (!user) return NextResponse.json({ error: "Không tìm thấy tài khoản." }, { status: 404 });
  return NextResponse.json({ fullName: user.fullName, email: user.email, role: user.role, hasAvatar: Boolean(user.avatarDataUrl) }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: Request) {
  const admin = await adminSession();
  if (!admin) return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
  let payload: unknown;
  try { payload = await request.json(); } catch { return NextResponse.json({ error: "Dữ liệu JSON không hợp lệ." }, { status: 400 }); }
  const data = profileSchema.safeParse(payload);
  if (!data.success) return NextResponse.json({ error: data.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." }, { status: 400 });
  const user = await prisma.user.update({ where: { id: admin.id }, data: { fullName: data.data.fullName }, select: { fullName: true, email: true } });
  return NextResponse.json({ ok: true, user });
}

export async function PUT(request: Request) {
  const admin = await adminSession();
  if (!admin) return NextResponse.json({ error: "Không có quyền truy cập." }, { status: 403 });
  let payload: unknown;
  try { payload = await request.json(); } catch { return NextResponse.json({ error: "Dữ liệu JSON không hợp lệ." }, { status: 400 }); }
  const data = passwordSchema.safeParse(payload);
  if (!data.success) return NextResponse.json({ error: data.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." }, { status: 400 });
  if (data.data.currentPassword === data.data.newPassword) return NextResponse.json({ error: "Mật khẩu mới phải khác mật khẩu cũ." }, { status: 400 });
  const user = await prisma.user.findUnique({ where: { id: admin.id }, select: { passwordHash: true } });
  if (!user || !(await bcrypt.compare(data.data.currentPassword, user.passwordHash))) return NextResponse.json({ error: "Mật khẩu hiện tại không đúng." }, { status: 400 });
  const passwordHash = await bcrypt.hash(data.data.newPassword, 12);
  await prisma.user.update({ where: { id: admin.id }, data: { passwordHash } });
  return NextResponse.json({ ok: true });
}
