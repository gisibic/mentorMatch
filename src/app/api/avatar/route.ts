import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseAvatar } from "@/lib/avatar";

export async function GET() {
  await connection();
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  const profile = await prisma.user.findUnique({ where: { id: user.id }, select: { avatarDataUrl: true } });
  return NextResponse.json({ hasAvatar: Boolean(profile?.avatarDataUrl), avatarUrl: profile?.avatarDataUrl ? `/api/avatars/${user.id}` : null }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user || !["MENTEE", "MENTOR", "ADMIN"].includes(user.role)) return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  let avatarDataUrl: string | null;
  try {
    const form = await request.formData();
    avatarDataUrl = await parseAvatar(form.get("avatar"));
    if (!avatarDataUrl) return NextResponse.json({ error: "Vui lòng chọn ảnh." }, { status: 400 });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Ảnh không hợp lệ." }, { status: 400 }); }
  await prisma.user.update({ where: { id: user.id }, data: { avatarDataUrl } });
  return NextResponse.json({ ok: true, avatarUrl: `/api/avatars/${user.id}?v=${Date.now()}` });
}

export async function DELETE() {
  const user = await currentUser();
  if (!user || !["MENTEE", "MENTOR", "ADMIN"].includes(user.role)) return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  await prisma.user.update({ where: { id: user.id }, data: { avatarDataUrl: null } });
  return NextResponse.json({ ok: true });
}
