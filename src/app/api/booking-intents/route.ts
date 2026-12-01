import { hasCompletedMenteeOnboarding } from "@/lib/mentee-onboarding";
import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vnDateParts } from "@/lib/booking-time";

const schema = z.object({
  mentorId: z.string().uuid(),
  sessions: z.array(z.object({
    startAt: z.string().datetime({ offset: true }),
    duration: z.union([z.literal(30), z.literal(60)]),
  })).min(1).max(5),
});

export async function GET(request: Request) {
  await connection();
  const user = await currentUser();
  if (user?.role !== "MENTEE") return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  if (!await hasCompletedMenteeOnboarding(user.id)) return NextResponse.json({error:"Vui lòng hoàn thành hồ sơ học tập."},{status:403});
  const mentorId = new URL(request.url).searchParams.get("mentorId");
  if (!mentorId || !z.string().uuid().safeParse(mentorId).success) return NextResponse.json({ error: "mentorId không hợp lệ" }, { status: 400 });
  const intent = await prisma.pendingBookingIntent.findFirst({
    where: { menteeId: user.id, mentorId }, orderBy: { updatedAt: "desc" },
    select: { status: true, sessions: true, failureReason: true, bookingIds: true, updatedAt: true },
  });
  return NextResponse.json({ intent }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (user?.role !== "MENTEE") return NextResponse.json({ error: "Chỉ Mentee được đặt lịch" }, { status: 403 });
  if (!await hasCompletedMenteeOnboarding(user.id)) return NextResponse.json({error:"Vui lòng hoàn thành hồ sơ học tập."},{status:403});
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Danh sách buổi không hợp lệ (tối đa 5)" }, { status: 400 });
  const { mentorId, sessions } = parsed.data;
  if (mentorId === user.id) return NextResponse.json({ error: "Không thể tự đặt lịch" }, { status: 400 });
  const now = Date.now();
  const times = sessions.map(s => ({ ...s, start: new Date(s.startAt), end: new Date(new Date(s.startAt).getTime() + s.duration * 60000) })).sort((a,b) => a.start.getTime() - b.start.getTime());
  for (let i=0; i<times.length; i++) {
    const s=times[i]; const local=vnDateParts(s.start);
    if (s.start.getTime() <= now + 30 * 60000 || s.start.getTime() > now + 60*86400000 || local.minutes % 30 !== 0 || vnDateParts(s.end).date !== local.date)
      return NextResponse.json({ error: "Chỉ chọn khung giờ hợp lệ, cách hiện tại 30 phút và trong 60 ngày tới" }, { status: 400 });
    if (i && times[i-1].end > s.start) return NextResponse.json({ error: "Các buổi được chọn chồng giờ" }, { status: 400 });
  }
  try {
    const result = await prisma.$transaction(async tx => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${mentorId}))`;
      const mentor=await tx.mentorProfile.findUnique({ where: { userId: mentorId }, include: { user: { select: { status: true } }, dateAvailabilities: true } });
      if (!mentor || mentor.approvalStatus !== "APPROVED" || mentor.user.status !== "ACTIVE") return { error: "Mentor chưa đủ điều kiện đặt lịch", status: 400 };
      for (const s of times) {
        const local=vnDateParts(s.start);
        if (!mentor.dateAvailabilities.some(a => a.date===local.date && a.startMin<=local.minutes && a.endMin>=local.minutes+s.duration))
          return { error: `Lịch ${local.date} không còn khả dụng`, status: 409 };
      }
      const existing = await tx.connectionRequest.findFirst({ where: { menteeId: user.id, mentorId, status: { in: ["PENDING", "ACCEPTED"] } }, orderBy: { createdAt: "desc" } });
      if (existing?.status === "ACCEPTED") return { error: "Đã kết nối. Vui lòng tải lại trang để xác nhận trực tiếp.", status: 409, alreadyAccepted: true };
      let connectionId=existing?.id;
      if (!connectionId) {
        const pendingCount=await tx.connectionRequest.count({ where: { menteeId: user.id, status: "PENDING" } });
        if (pendingCount>=5) return { error: "Bạn đã có 5 kết nối chờ duyệt", status: 409 };
        const connection=await tx.connectionRequest.create({ data: { menteeId: user.id, mentorId, message: "Tôi muốn đặt các buổi học đã chọn. Mong Mentor chấp nhận kết nối để hệ thống xác nhận lịch học." } });
        connectionId=connection.id;
      }
      // Một yêu cầu kết nối có đúng một nguyện vọng lịch, ghi đè khi Mentee chủ động chọn lại.
      const intent=await tx.pendingBookingIntent.upsert({
        where: { connectionRequestId: connectionId },
        create: { connectionRequestId: connectionId, menteeId: user.id, mentorId, sessions: sessions, status: "PENDING" },
        update: { sessions: sessions, status: "PENDING", failureReason: null, bookingIds: [] },
      });
      return { ok: true, requestId: connectionId, intentId: intent.id, status: "PENDING" };
    }, { timeout: 15000, maxWait: 10000 });
    if ("error" in result) return NextResponse.json(result, { status: typeof result.status === "number" ? result.status : 400 });
    return NextResponse.json(result, { status: 201 });
  } catch (e) {
    console.error("Create booking intent error", e);
    return NextResponse.json({ error: "Không thể lưu lịch chờ kết nối. Kiểm tra kết nối database." }, { status: 500 });
  }
}
