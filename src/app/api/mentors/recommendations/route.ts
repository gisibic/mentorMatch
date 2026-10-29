import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET(req: Request) {
 const user = await currentUser();
 if (user?.role !== "MENTEE") return NextResponse.json({ error: "Chỉ Mentee được xem gợi ý cá nhân hóa." }, { status: 403 });
 const url = new URL(req.url);
 const q = (url.searchParams.get("q") ?? "").trim().slice(0, 80);
 const topicId = url.searchParams.get("topicId") ?? "";
 const maxPrice = Number(url.searchParams.get("maxPrice") || 0);
 if (!Number.isFinite(maxPrice) || maxPrice < 0) return NextResponse.json({ error: "Ngân sách không hợp lệ." }, { status: 400 });
 const mentee = await prisma.menteeProfile.findUnique({ where: { userId: user.id } });
 const profiles = await prisma.mentorProfile.findMany({ where: { approvalStatus: "APPROVED", user: { status: "ACTIVE", role: "MENTOR", ...(q ? { fullName: { contains: q, mode: "insensitive" } } : {}) }, prices: { some: { isActive: true, ...(maxPrice > 0 ? { amountVnd: { lte: maxPrice } } : {}) } }, ...(topicId ? { topics: { some: { topicId } } } : {}) }, include: { user: { select: { fullName: true } }, topics: { include: { topic: true } }, prices: { where: { isActive: true } } }, take: 100 });
 // Transparent partial heuristic: 60 topic, 25 budget, 15 documented experience.
 // Level / availability / goal matching require new structured columns and must not be fabricated.
 const mentors = profiles.map(p => {
  const topics = p.topics.map(t => ({ id: t.topic.id, name: t.topic.name }));
  const price = Math.min(...p.prices.map(x => x.amountVnd));
  const topic = topicId ? (topics.some(t => t.id === topicId) ? 60 : 0) : Math.min(60, topics.length * 15);
  const budget = maxPrice > 0 ? (price <= maxPrice ? 25 : 0) : 15;
  const experience = Math.min(15, p.experienceYears * 3);
  return { id: p.userId, name: p.user.fullName, bio: p.bio, experienceYears: p.experienceYears, prices: p.prices.map(x => ({ duration: x.duration, amountVnd: x.amountVnd })), topics, score: topic + budget + experience, reasons: [topicId ? "Phù hợp chủ đề đã chọn" : "Có chủ đề hướng dẫn", maxPrice ? "Giá trong ngân sách" : "Có bảng giá", `${p.experienceYears} năm kinh nghiệm`], menteeLevel: mentee?.currentLevel ?? "A1" };
 }).sort((a,b) => b.score - a.score).slice(0,5);
 return NextResponse.json({ mentors, scoringNote: "Điểm gợi ý thử nghiệm, chưa sử dụng lịch rảnh và cấp độ Mentor." });
}
