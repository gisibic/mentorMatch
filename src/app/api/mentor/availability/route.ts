import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const row = z.object({ dayOfWeek: z.number().int().min(1).max(7), startMin: z.number().int().min(0).max(1410), endMin: z.number().int().min(30).max(1440) })
  .refine(x => x.startMin < x.endMin && x.startMin % 30 === 0 && x.endMin % 30 === 0);
const schema = z.object({ slots: z.array(row).max(60) });

export async function GET() {
  const user = await currentUser();
  if (user?.role !== "MENTOR") return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  const profile = await prisma.mentorProfile.findUnique({ where: { userId: user.id } });
  if (!profile) return NextResponse.json({ slots: [] });
  const slots = await prisma.mentorAvailability.findMany({ where: { mentorId: profile.id }, orderBy: [{ dayOfWeek: "asc" }, { startMin: "asc" }] });
  return NextResponse.json({ slots });
}

export async function PUT(req: Request) {
  const user = await currentUser();
  if (user?.role !== "MENTOR") return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Lịch rảnh không hợp lệ. Dùng giờ theo từng 30 phút." }, { status: 400 });
  const sorted = [...parsed.data.slots].sort((a,b) => a.dayOfWeek-b.dayOfWeek || a.startMin-b.startMin);
  for (let i=1; i<sorted.length; i++) {
    if (sorted[i].dayOfWeek === sorted[i-1].dayOfWeek && sorted[i].startMin < sorted[i-1].endMin) return NextResponse.json({ error: "Các khung giờ không được chồng lên nhau." }, { status: 400 });
  }
  const profile = await prisma.mentorProfile.findUnique({ where: { userId: user.id } });
  if (!profile) return NextResponse.json({ error: "Vui lòng hoàn thiện hồ sơ Mentor." }, { status: 400 });
  await prisma.$transaction(async tx => {
    await tx.mentorAvailability.deleteMany({ where: { mentorId: profile.id } });
    if (sorted.length) await tx.mentorAvailability.createMany({ data: sorted.map(x => ({ ...x, mentorId: profile.id })) });
  });
  return NextResponse.json({ ok: true });
}
