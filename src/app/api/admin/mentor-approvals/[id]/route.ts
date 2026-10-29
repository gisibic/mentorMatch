import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
const schema = z.object({ decision: z.enum(["APPROVED", "REJECTED"]) });
export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Mã hồ sơ không hợp lệ." }, { status: 400 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "JSON không hợp lệ." }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Quyết định không hợp lệ." }, { status: 400 });
  const result = await prisma.mentorProfile.updateMany({ where: { id, approvalStatus: "PENDING", bio: { not: null }, topics: { some: {} } }, data: { approvalStatus: parsed.data.decision } });
  if (result.count === 0) return NextResponse.json({ error: "Hồ sơ chưa đầy đủ hoặc không còn ở trạng thái chờ duyệt." }, { status: 409 });
  return NextResponse.json({ ok: true });
}
