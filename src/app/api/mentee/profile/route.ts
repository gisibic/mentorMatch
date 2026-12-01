import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ currentLevel: z.enum(["A1", "A2", "B1"]), weeklyHours: z.number().int().min(1).max(40), learningGoal: z.string().trim().min(10).max(1000) });
async function mentee() { const u = await currentUser(); return u?.role === "MENTEE" ? u : null; }
export async function GET() {
  await connection();
  const user = await mentee();
  if (!user) return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  const profile = await prisma.menteeProfile.findUnique({ where: { userId: user.id }, select: { currentLevel: true, weeklyHours: true, learningGoal: true } });
  return NextResponse.json({ profile });
}
export async function PATCH(req: Request) {
  const user = await mentee();
  if (!user) return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "JSON không hợp lệ." }, { status: 400 }); }
  const result = schema.safeParse(body);
  if (!result.success) return NextResponse.json({ error: "Vui lòng nhập mục tiêu tối thiểu 10 ký tự, 1–40 giờ/tuần và trình độ A1–B1." }, { status: 400 });
  const profile = await prisma.menteeProfile.upsert({ where: { userId: user.id }, update: result.data, create: { userId: user.id, ...result.data } });
  return NextResponse.json({ ok: true, profile });
}
