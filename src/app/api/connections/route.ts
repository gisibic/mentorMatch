import { hasCompletedMenteeOnboarding } from "@/lib/mentee-onboarding";
import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
const schema = z.object({ mentorId: z.string().uuid(), message: z.string().trim().min(10).max(500) });
export async function GET() {
 await connection();
 const user = await currentUser();
 if (!user || user.role === "ADMIN") return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
 if(user.role==="MENTEE" && !await hasCompletedMenteeOnboarding(user.id)) return NextResponse.json({error:"Vui lòng hoàn thành hồ sơ học tập."},{status:403});
 const requests = await prisma.connectionRequest.findMany({ where: user.role === "MENTEE" ? { menteeId: user.id } : { mentorId: user.id }, include: { mentee: { select: { fullName: true } }, mentor: { select: { fullName: true } } }, orderBy: { createdAt: "desc" }, take: 100 });
 return NextResponse.json({ requests });
}
export async function POST(req: Request) {
 const user = await currentUser();
 if (user?.role !== "MENTEE") return NextResponse.json({ error: "Chỉ Mentee được gửi kết nối." }, { status: 403 });
 if (!await hasCompletedMenteeOnboarding(user.id)) return NextResponse.json({error:"Vui lòng hoàn thành hồ sơ học tập."},{status:403});
 let json: unknown; try { json = await req.json(); } catch { return NextResponse.json({ error: "JSON không hợp lệ." }, { status: 400 }); }
 const parsed = schema.safeParse(json); if (!parsed.success) return NextResponse.json({ error: "Mentor hoặc lời nhắn không hợp lệ (10–500 ký tự)." }, { status: 400 });
 const { mentorId, message } = parsed.data;
 if (mentorId === user.id) return NextResponse.json({ error: "Không thể tự gửi yêu cầu." }, { status: 400 });
 const mentor = await prisma.mentorProfile.findUnique({ where: { userId: mentorId }, include: { user: { select: { status: true, role: true } } } });
 if (!mentor || mentor.approvalStatus !== "APPROVED" || mentor.user.status !== "ACTIVE" || mentor.user.role !== "MENTOR") return NextResponse.json({ error: "Mentor chưa sẵn sàng nhận kết nối." }, { status: 400 });
 const exists = await prisma.connectionRequest.findFirst({ where: { menteeId: user.id, mentorId, status: { in: ["PENDING", "ACCEPTED"] } } });
 if (exists) return NextResponse.json({ error: "Bạn đã có yêu cầu đang chờ hoặc đã kết nối Mentor này." }, { status: 409 });
 const pending = await prisma.connectionRequest.count({ where: { menteeId: user.id, status: "PENDING" } });
 if (pending >= 5) return NextResponse.json({ error: "Bạn chỉ được có tối đa 5 yêu cầu đang chờ." }, { status: 409 });
 // Database partial unique indexes are needed in the future for race-proof limits.
 const request = await prisma.connectionRequest.create({ data: { menteeId: user.id, mentorId, message } });
 return NextResponse.json({ ok: true, requestId: request.id }, { status: 201 });
}
