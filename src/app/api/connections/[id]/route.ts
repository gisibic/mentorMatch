import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vnDateParts } from "@/lib/booking-time";

const schema = z.object({ status: z.enum(["ACCEPTED", "REJECTED", "CANCELLED"]) });
const sessionSchema = z.array(z.object({
  startAt: z.string().datetime({ offset: true }),
  duration: z.union([z.literal(30), z.literal(60)]),
})).min(1).max(5);

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user=await currentUser();
  if (!user || user.role === "ADMIN") return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  const { id }=await params;
  const parsed=schema.safeParse(await req.json().catch(()=>null));
  if (!parsed.success) return NextResponse.json({ error: "Trạng thái không hợp lệ" }, { status: 400 });
  const { status }=parsed.data;
  if (status === "CANCELLED" ? user.role !== "MENTEE" : user.role !== "MENTOR")
    return NextResponse.json({ error: "Không có quyền cập nhật yêu cầu này" }, { status: 403 });
  try {
    const result=await prisma.$transaction(async tx => {
      const connection=await tx.connectionRequest.findFirst({ where: { id, status: "PENDING", ...(user.role === "MENTEE" ? { menteeId: user.id } : { mentorId: user.id }) } });
      if (!connection) return { error: "Yêu cầu không tồn tại hoặc đã được xử lý", code: 409 };
      // Chặn race với các yêu cầu đặt lịch khác cùng Mentor.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${connection.mentorId}))`;
      const changed=await tx.connectionRequest.updateMany({ where: { id, status: "PENDING" }, data: { status } });
      if (changed.count !== 1) return { error: "Yêu cầu đã được xử lý", code: 409 };
      const intent=await tx.pendingBookingIntent.findUnique({ where: { connectionRequestId: id } });
      if (!intent) return { ok: true, bookingStatus: "NONE" };
      if (status !== "ACCEPTED") {
        await tx.pendingBookingIntent.update({ where: { id: intent.id }, data: { status: "CANCELLED", failureReason: "Yêu cầu kết nối không được chấp nhận" } });
        return { ok: true, bookingStatus: "CANCELLED" };
      }
      const sessionsParsed=sessionSchema.safeParse(intent.sessions);
      if (!sessionsParsed.success) {
        await tx.pendingBookingIntent.update({ where: { id: intent.id }, data: { status: "NEEDS_RESELECTION", failureReason: "Dữ liệu lịch đã lưu không hợp lệ" } });
        return { ok: true, bookingStatus: "NEEDS_RESELECTION" };
      }
      const sessions=sessionsParsed.data.map(s => ({ startAt: new Date(s.startAt), duration: s.duration, endAt: new Date(new Date(s.startAt).getTime()+s.duration*60000) })).sort((a,b)=>a.startAt.getTime()-b.startAt.getTime());
      const mentor=await tx.mentorProfile.findUnique({ where: { userId: connection.mentorId }, include: { dateAvailabilities: true, user: { select: { status: true } } } });
      let reason="";
      if (!mentor || mentor.approvalStatus !== "APPROVED" || mentor.user.status !== "ACTIVE") reason="Mentor chưa đủ điều kiện nhận đặt lịch";
      const now=Date.now();
      if (!reason) for (let i=0; i<sessions.length; i++) {
        const s=sessions[i]; const local=vnDateParts(s.startAt);
        if (s.startAt.getTime()<=now+30*60000 || s.startAt.getTime()>now+60*86400000 || local.minutes%30!==0 || vnDateParts(s.endAt).date!==local.date || (i>0 && sessions[i-1].endAt>s.startAt)) { reason="Một hoặc nhiều khung giờ đã quá hạn hoặc không hợp lệ"; break; }
        if (!mentor!.dateAvailabilities.some(a=>a.date===local.date && a.startMin<=local.minutes && a.endMin>=local.minutes+s.duration)) { reason="Mentor đã thay đổi lịch rảnh, vui lòng chọn giờ khác"; break; }
      }
      if (!reason) {
        const rangeStart=sessions[0].startAt;
        const rangeEnd=sessions.reduce((a,s)=>s.endAt>a?s.endAt:a,sessions[0].endAt);
        const busy=await tx.booking.findMany({ where: {
          OR: [{ mentorId: connection.mentorId }, { menteeId: connection.menteeId }],
          startAt: { lt: rangeEnd }, endAt: { gt: rangeStart },
          AND: [{ OR: [ { status: { in: ["CONFIRMED", "COMPLETED"] } }, { status: "PENDING_PAYMENT", holdUntil: { gt: new Date() } } ] }],
        }, select: { startAt: true, endAt: true } });
        if (sessions.some(s=>busy.some(b=>b.startAt<s.endAt && b.endAt>s.startAt))) reason="Một số khung giờ đã có người đặt, vui lòng chọn lại";
      }
      if (reason) {
        await tx.pendingBookingIntent.update({ where: { id: intent.id }, data: { status: "NEEDS_RESELECTION", failureReason: reason } });
        return { ok: true, bookingStatus: "NEEDS_RESELECTION", message: reason };
      }
      const bookingIds: string[]=[];
      for (const s of sessions) {
        const booking=await tx.booking.create({ data: { menteeId: connection.menteeId, mentorId: connection.mentorId, startAt: s.startAt, endAt: s.endAt, duration: s.duration, amountVnd: 0, status: "CONFIRMED", holdUntil: s.endAt } });
        bookingIds.push(booking.id);
      }
      await tx.pendingBookingIntent.update({ where: { id: intent.id }, data: { status: "CONFIRMED", bookingIds, failureReason: null } });
      return { ok: true, bookingStatus: "CONFIRMED", bookingIds };
    }, { timeout: 20000, maxWait: 10000 });
    if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.code });
    return NextResponse.json(result);
  } catch(e) {
    console.error("Connection approval / auto booking failed", e);
    return NextResponse.json({ error: "Không thể cập nhật kết nối hoặc lịch học. Vui lòng thử lại." }, { status: 500 });
  }
}
