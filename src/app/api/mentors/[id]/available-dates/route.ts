import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { localDateMinuteToUTC, vnDateParts } from "@/lib/booking-time";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(req.url);
  const duration = Number(url.searchParams.get("duration") ?? "60");
  if (duration !== 30 && duration !== 60) {
    return NextResponse.json({ error: "Thời lượng không hợp lệ" }, { status: 400 });
  }

  const mentor = await prisma.mentorProfile.findUnique({
    where: { userId: id },
    include: { user: { select: { status: true } }, prices: { where: { duration, isActive: true } }, availabilities: true },
  });
  if (!mentor || mentor.approvalStatus !== "APPROVED" || mentor.user.status !== "ACTIVE" || !mentor.prices.length) {
    return NextResponse.json({ error: "Mentor chưa mở lịch hoặc giá cho thời lượng này" }, { status: 404 });
  }

  const now = new Date();
  const todayVN = vnDateParts(now).date;
  const dayMillis = 86_400_000;
  const todayUtc = Date.parse(`${todayVN}T00:00:00.000Z`);
  const limit = new Date(now.getTime() + 60 * dayMillis);
  const busy = await prisma.booking.findMany({
    where: {
      mentorId: id,
      startAt: { lt: new Date(limit.getTime() + dayMillis) },
      endAt: { gt: localDateMinuteToUTC(todayVN, 0) },
      OR: [{ status: { in: ["CONFIRMED", "COMPLETED"] } }, { status: "PENDING_PAYMENT", holdUntil: { gt: now } }],
    },
    select: { startAt: true, endAt: true },
  });

  const dates: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const day = new Date(todayUtc + i * dayMillis).toISOString().slice(0, 10);
    const dow = vnDateParts(localDateMinuteToUTC(day, 0)).dayOfWeek;
    const windows = mentor.availabilities.filter(a => a.dayOfWeek === dow);
    let hasSlot = false;
    for (const window of windows) {
      for (let minute = window.startMin; minute + duration <= window.endMin; minute += 30) {
        const start = localDateMinuteToUTC(day, minute);
        const end = localDateMinuteToUTC(day, minute + duration);
        if (start.getTime() <= now.getTime() + 30 * 60_000 || start > limit) continue;
        if (busy.some(b => b.startAt < end && b.endAt > start)) continue;
        hasSlot = true;
        break;
      }
      if (hasSlot) break;
    }
    if (hasSlot) dates.push(day);
  }

  return NextResponse.json({ dates, amountVnd: mentor.prices[0].amountVnd });
}
