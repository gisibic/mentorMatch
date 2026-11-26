import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { localDateMinuteToUTC, validDay, vnDateParts } from "@/lib/booking-time";

type Interval = { startMin: number; endMin: number };
const slotSchema = z.object({
  startMin: z.number().int().min(0).max(1410),
  endMin: z.number().int().min(30).max(1440),
}).refine(s => s.startMin < s.endMin && s.startMin % 30 === 0 && s.endMin % 30 === 0);
const inputSchema = z.object({
  dates: z.array(z.string().refine(validDay)).min(1).max(31),
  slots: z.array(slotSchema).min(1).max(36),
  mode: z.enum(["add", "replace"]),
});
function minutes(slots: Interval[]): number[] {
  const result = new Set<number>();
  for (const s of slots) for (let m = s.startMin; m < s.endMin; m += 30) result.add(m);
  return [...result].sort((a, b) => a - b);
}
function windows(starts: number[]): Interval[] {
  const result: Interval[] = [];
  for (const startMin of [...starts].sort((a, b) => a - b)) {
    const last = result.at(-1);
    if (last && last.endMin === startMin) last.endMin += 30;
    else result.push({startMin, endMin: startMin + 30});
  }
  return result;
}
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });
  if (user.role !== "MENTOR") return NextResponse.json({ error: "Chỉ Mentor được xếp lịch" }, { status: 403 });
  const parsed = inputSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Ngày hoặc khung giờ không hợp lệ (tối đa 31 ngày/lần)" }, { status: 400 });
  const { dates, slots, mode } = parsed.data;
  if (new Set(dates).size !== dates.length) return NextResponse.json({ error: "Danh sách ngày bị trùng" }, { status: 400 });
  const now = new Date();
  const today = vnDateParts(now).date;
  const max = new Date(`${today}T00:00:00Z`).getTime() + 180 * 86400000;
  if (dates.some(d => d < today || new Date(`${d}T00:00:00Z`).getTime() > max))
    return NextResponse.json({ error: "Chỉ được thiết lập trong 180 ngày tới" }, { status: 400 });
  const chosen = minutes(slots);
  if (!chosen.length || chosen.length > 36) return NextResponse.json({ error: "Số khung giờ không hợp lệ" }, { status: 400 });
  const profile = await prisma.mentorProfile.findUnique({ where: {userId: user.id}, select:{id:true} });
  if (!profile) return NextResponse.json({ error: "Chưa có hồ sơ Mentor" }, { status: 404 });
  try {
    const result = await prisma.$transaction(async tx => {
      // Cùng khóa với API đặt lịch để không đọc/ghi lịch song song.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${user.id}))`;
      const existing = await tx.mentorDateAvailability.findMany({
        where: {mentorId: profile.id, date: {in: dates}},
        select: {date:true,startMin:true,endMin:true},
      });
      const first = [...dates].sort()[0];
      const last = [...dates].sort().at(-1)!;
      const bookings = await tx.booking.findMany({
        where: {
          mentorId:user.id,
          startAt:{lt:localDateMinuteToUTC(last,1440)},
          endAt:{gt:localDateMinuteToUTC(first,0)},
          OR:[{status:{in:["CONFIRMED","COMPLETED"]}},{status:"PENDING_PAYMENT",holdUntil:{gt:now}}],
        },
        select:{startAt:true,endAt:true},
      });
      const write: {mentorId:string;date:string;startMin:number;endMin:number}[] = [];
      for (const date of dates) {
        const current = existing.filter(s => s.date === date);
        const starts = mode === "add" ? [...new Set([...minutes(current),...chosen])] : chosen;
        const intervals = windows(starts);
        const from = localDateMinuteToUTC(date,0);
        const to = localDateMinuteToUTC(date,1440);
        for (const booking of bookings) {
          if (booking.startAt >= to || booking.endAt <= from) continue;
          if (booking.startAt < from || booking.endAt > to) return {error:`Ngày ${date} có Booking vượt ranh giới ngày; không thể cập nhật hàng loạt`,status:409};
          const start = vnDateParts(booking.startAt).minutes;
          const end = vnDateParts(booking.endAt).minutes;
          if (!intervals.some(s=>s.startMin<=start&&s.endMin>=end))
            return {error:`Ngày ${date} có giờ đã được đặt; không thể ghi đè làm mất Booking`,status:409};
        }
        for (const s of intervals) write.push({mentorId:profile.id,date,...s});
      }
      await tx.mentorDateAvailability.deleteMany({where:{mentorId:profile.id,date:{in:dates}}});
      if (write.length) await tx.mentorDateAvailability.createMany({data:write});
      return {ok:true,datesUpdated:dates.length,slotsWritten:write.length};
    });
    return NextResponse.json(result,{status:"error" in result?result.status:200});
  } catch (e) {
    console.error("Bulk availability failed",e);
    return NextResponse.json({error:"Không lưu được lịch hàng loạt. Vui lòng thử lại."},{status:500});
  }
}
