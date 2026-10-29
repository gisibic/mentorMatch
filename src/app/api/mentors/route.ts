import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET(req: Request) {
 const url = new URL(req.url);
 const q = (url.searchParams.get("q") ?? "").trim().slice(0, 80);
 const topicId = url.searchParams.get("topicId") || undefined;
 const level = url.searchParams.get("level") || undefined;
 const maxPrice = Number(url.searchParams.get("maxPrice") || "0");
 if (level && !["A1", "A2", "B1"].includes(level)) return NextResponse.json({ error: "Trình độ không hợp lệ." }, { status: 400 });
 if (!Number.isFinite(maxPrice) || maxPrice < 0) return NextResponse.json({ error: "Ngân sách không hợp lệ." }, { status: 400 });
 const profiles = await prisma.mentorProfile.findMany({
  where: { approvalStatus: "APPROVED", user: { status: "ACTIVE", role: "MENTOR", ...(q ? { fullName: { contains: q, mode: "insensitive" } } : {}) }, topics: topicId ? { some: { topicId } } : undefined,
    prices: { some: { isActive: true, ...(maxPrice > 0 ? { amountVnd: { lte: maxPrice } } : {}) } } },
  include: { user: { select: { id: true, fullName: true } }, topics: { include: { topic: { select: { id: true, name: true } } } }, prices: { where: { isActive: true }, orderBy: { duration: "asc" } } },
  orderBy: { updatedAt: "desc" }, take: 100
 });
 // Supported English levels aren't stored yet; all approved mentors can serve A1-B1 in this MVP.
 return NextResponse.json({ mentors: profiles.map(p => ({ id: p.userId, name: p.user.fullName, bio: p.bio, experienceYears: p.experienceYears, topics: p.topics.map(t => t.topic), prices: p.prices.map(v => ({ duration: v.duration, amountVnd: v.amountVnd })) })), levelFilterApplied: false });
}
