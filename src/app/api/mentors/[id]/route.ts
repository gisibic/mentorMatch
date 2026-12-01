import { connection, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
 await connection();
 const { id } = await params;
 if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "ID không hợp lệ." }, { status: 400 });
 const p = await prisma.mentorProfile.findUnique({ where: { userId: id }, include: { user: { select: { id: true, fullName: true, status: true, role: true } }, topics: { include: { topic: true } }, prices: { where: { isActive: true }, orderBy: { duration: "asc" } } } });
 if (!p || p.approvalStatus !== "APPROVED" || p.user.status !== "ACTIVE" || p.user.role !== "MENTOR") return NextResponse.json({ error: "Không tìm thấy Mentor." }, { status: 404 });
 return NextResponse.json({ mentor: { id: p.userId, name: p.user.fullName, bio: p.bio, experienceYears: p.experienceYears, topics: p.topics.map(t => ({ id: t.topic.id, name: t.topic.name })), prices: p.prices.map(x => ({ duration: x.duration, amountVnd: x.amountVnd })) } });
}
