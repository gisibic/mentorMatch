import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vnDateParts } from "@/lib/booking-time";
import { configured } from "@/lib/vnpay";

const inputSchema = z.object({
  mentorId: z.string().uuid(),
  sessions: z.array(z.object({
    startAt: z.string().datetime({ offset: true }),
    duration: z.union([z.literal(30), z.literal(60)]),
  })).min(1).max(5),
});

type Failure = { error: string; status: number };
const fail = (error: string, status = 400): Failure => ({ error, status });

export async function POST(request: Request) {
  const user = await currentUser();
  if (user?.role !== "MENTEE") return NextResponse.json(fail("Chỉ Mentee được đặt lịch", 403), { status: 403 });

  if (!configured()) return NextResponse.json(fail("Chưa cấu hình VNPAY Sandbox", 503), {status:503});

  const parsed = inputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json(fail("Danh sách buổi học không hợp lệ; tối đa 5 buổi"), { status: 400 });

  const { mentorId } = parsed.data;
  const now = new Date();
  const lastAllowed = new Date(now.getTime() + 60 * 86400000);
  const sessions = parsed.data.sessions.map(s => ({
    startAt: new Date(s.startAt), duration: s.duration,
    endAt: new Date(new Date(s.startAt).getTime() + s.duration * 60000),
  })).sort((a, b) => a.startAt.getTime() - b.startAt.getTime());

  // Không cho trùng slot, không cho hai slot 60 phút chồng nhau.
  for (let i = 0; i < sessions.length; i++) {
    const s = sessions[i];
    const local = vnDateParts(s.startAt);
    if (s.startAt <= new Date(now.getTime() + 30 * 60000) || s.startAt > lastAllowed)
      return NextResponse.json(fail("Chỉ được đặt trước ít nhất 30 phút và trong 60 ngày"), { status: 400 });
    if (local.minutes % 30 !== 0 || vnDateParts(s.endAt).date !== local.date)
      return NextResponse.json(fail("Giờ phải theo bước 30 phút và không qua ngày"), { status: 400 });
    if (i > 0 && sessions[i - 1].endAt > s.startAt)
      return NextResponse.json(fail("Các khung giờ đã chọn chồng nhau; vui lòng bỏ bớt"), { status: 400 });
  }

  try {
    const result = await prisma.$transaction(async tx => {
      // Giữ khóa tới khi COMMIT/ROLLBACK, tránh hai người giữ cùng một slot cùng lúc.
      // executeRaw không cố đọc kết quả PostgreSQL kiểu void như queryRaw.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${mentorId}))`;

      const mentor = await tx.mentorProfile.findUnique({
        where: { userId: mentorId },
        include: { user: { select: { status: true } }, dateAvailabilities: true, prices: true },
      });
      if (!mentor || mentor.approvalStatus !== "APPROVED" || mentor.user.status !== "ACTIVE")
        return fail("Mentor chưa đủ điều kiện nhận đặt lịch", 400);

      const accepted = await tx.connectionRequest.findFirst({
        where: { menteeId: user.id, mentorId, status: "ACCEPTED" }, select: { id: true },
      });
      if (!accepted) return fail("Mentor chưa chấp nhận yêu cầu kết nối", 403);

      for (const s of sessions) {
        const local = vnDateParts(s.startAt);
        const available = mentor.dateAvailabilities.some(a => a.date === local.date && a.startMin <= local.minutes && a.endMin >= local.minutes + s.duration);
        if (!available) return fail(`Khung giờ ${local.date} không thuộc lịch rảnh Mentor`, 409);
      }

      const rangeStart = sessions[0].startAt;
      const rangeEnd = sessions.reduce((m, s) => s.endAt > m ? s.endAt : m, sessions[0].endAt);
      const busy = await tx.booking.findMany({
        where: {
          OR: [{ mentorId }, { menteeId: user.id }],
          startAt: { lt: rangeEnd }, endAt: { gt: rangeStart },
          AND: [{ OR: [
            { status: { in: ["CONFIRMED", "COMPLETED"] } },
            { status: "PENDING_PAYMENT", holdUntil: { gt: new Date() } },
          ] }],
        },
        select: { startAt: true, endAt: true, mentorId: true, menteeId: true },
      });
      for (const s of sessions) {
        if (busy.some(b => b.startAt < s.endAt && b.endAt > s.startAt))
          return fail("Có khung giờ đã được đặt hoặc trùng lịch của bạn. Hãy tải lại lịch.", 409);
      }

      // Chỉ giữ lịch tạm 15 phút, chưa xác nhận khi chưa thanh toán.
      const holdUntil = new Date(Date.now() + 15 * 60_000);
      // Cần thời gian thanh toán trước khi buổi học bắt đầu.
      if (sessions.some(s => s.startAt <= holdUntil)) return fail("Buổi học quá gần để hoàn tất thanh toán", 409);
      const amounts = sessions.map(s => {
        const rate = mentor.prices.find(p => p.duration === s.duration && p.isActive);
        return rate?.amountVnd ?? null;
      });
      if (amounts.some(x => x === null || x! <= 0)) return fail("Mentor chưa thiết lập bảng giá cho khung giờ này", 409);
      const total = amounts.reduce<number>((sum, x) => sum + (x ?? 0), 0);
      if (!Number.isSafeInteger(total) || total <= 0) return fail("Tổng tiền không hợp lệ", 400);
      const order = await tx.paymentOrder.create({data:{amountVnd:total, status:"PENDING"}});
      const bookingIds:string[]=[];
      for (let i=0;i<sessions.length;i++) {
        const s=sessions[i];
        const booking=await tx.booking.create({data:{menteeId:user.id,mentorId,startAt:s.startAt,endAt:s.endAt,duration:s.duration,amountVnd:amounts[i]!,status:"PENDING_PAYMENT",holdUntil}});
        bookingIds.push(booking.id);
        await tx.paymentOrderItem.create({data:{orderId:order.id,bookingId:booking.id}});
      }
      return {ok:true as const,bookingIds,orderId:order.id,amountVnd:total,holdUntil,status:"PENDING_PAYMENT" as const};

    }, { timeout: 15000, maxWait: 10000 });

    if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Batch booking error", error instanceof Error ? error.name : "UNKNOWN");
    return NextResponse.json({ error: "Không thể xác nhận lịch lúc này. Hãy kiểm tra lịch học trước khi thử lại." }, { status: 500 });
  }
}
