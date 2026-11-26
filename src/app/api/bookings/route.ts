import { hasCompletedMenteeOnboarding } from "@/lib/mentee-onboarding";
import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vnDateParts } from "@/lib/booking-time";
const schema=z.object({mentorId:z.string().uuid(),startAt:z.string().datetime({offset:true}),duration:z.union([z.literal(30),z.literal(60)])});
export async function GET(){
 const user=await currentUser();
 if(!user || user.role==="ADMIN") return NextResponse.json({error:"Không có quyền"},{status:403});
 if(user.role==="MENTEE" && !await hasCompletedMenteeOnboarding(user.id)) return NextResponse.json({error:"Vui lòng hoàn thành hồ sơ học tập."},{status:403});
 const bookings=await prisma.booking.findMany({where:user.role==="MENTEE"?{menteeId:user.id}:{mentorId:user.id},include:{order:true,mentor:{select:{fullName:true}},mentee:{select:{fullName:true}}},orderBy:{startAt:"desc"},take:100});
 return NextResponse.json({bookings});
}
// Dùng chung logic chống trùng giờ và xác nhận ngay của batch.
import { POST as batchPOST } from "@/app/api/bookings/batch/route";
export async function POST(req: Request) {
  const payload = await req.json().catch(() => null);
  const parsed = schema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ error: "Thông tin đặt lịch không hợp lệ" }, { status: 400 });
  return batchPOST(new Request(req.url, {
    method: "POST", headers: { "Content-Type": "application/json", cookie: req.headers.get("cookie") ?? "" },
    body: JSON.stringify({ mentorId: parsed.data.mentorId, sessions: [{ startAt: parsed.data.startAt, duration: parsed.data.duration }] }),
  }));
}
