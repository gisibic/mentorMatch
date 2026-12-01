import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ bio: z.string().trim().min(30).max(2000), experienceYears: z.number().int().min(0).max(50), maxMentees: z.number().int().min(1).max(30), topicIds: z.array(z.string().uuid()).min(1).max(10) });
async function mentor() { const u = await currentUser(); return u?.role === "MENTOR" ? u : null; }
export async function GET() {
  await connection();
  const user = await mentor();
  if (!user) return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  const profile = await prisma.mentorProfile.findUnique({ where: { userId: user.id }, include: { topics: { select: { topicId: true } } } });
  return NextResponse.json({ profile });
}
export async function PATCH(req: Request) {
  const user = await mentor();
  if (!user) return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "JSON không hợp lệ." }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Hồ sơ chưa hợp lệ (giới thiệu ít nhất 30 ký tự; chọn ít nhất 1 chủ đề)." }, { status: 400 });
  const { bio, experienceYears, maxMentees, topicIds } = parsed.data;
  if (new Set(topicIds).size !== topicIds.length) return NextResponse.json({ error: "Chủ đề bị trùng." }, { status: 400 });
  const count = await prisma.topic.count({ where: { id: { in: topicIds } } });
  if (count !== topicIds.length) return NextResponse.json({ error: "Chủ đề không tồn tại." }, { status: 400 });
  // Profile changes require a new admin review to avoid publishing unverified information.
  await prisma.mentorProfile.update({
    where: { userId: user.id },
    data: { bio, experienceYears, maxMentees, approvalStatus: "PENDING", topics: { deleteMany: {}, create: topicIds.map(topicId => ({ topic: { connect: { id: topicId } } })) } },
  });
  return NextResponse.json({ ok: true, message: "Đã lưu hồ sơ; đang chờ Admin duyệt lại." });
}
