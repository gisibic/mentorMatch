import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { localDateMinuteToUTC, validDay, vnDateParts } from "@/lib/booking-time";
export async function GET(req: Request, { params }: {params: Promise<{id:string}>}) {
  const {id} = await params;
  const url = new URL(req.url);
  const date = url.searchParams.get("date") ?? "";
  const duration = Number(url.searchParams.get("duration") ?? "60");
  if (!validDay(date) || ![30,60].includes(duration)) return NextResponse.json({error:"Ngày hoặc thời lượng không hợp lệ"},{status:400});
  const profile = await prisma.mentorProfile.findUnique({where:{userId:id},include:{user:{select:{status:true}},prices:{where:{duration,isActive:true}},}});
  if (!profile || profile.approvalStatus!=="APPROVED" || profile.user.status!=="ACTIVE" || !profile.prices.length) return NextResponse.json({error:"Mentor chưa sẵn sàng"},{status:404});
  const dayOfWeek = vnDateParts(localDateMinuteToUTC(date, 0)).dayOfWeek;
  const availability = await prisma.mentorAvailability.findMany({where:{mentorId:profile.id,dayOfWeek}});
  const now = new Date();
  const existing = await prisma.booking.findMany({where:{mentorId:id,startAt:{lt:localDateMinuteToUTC(date,1440)},endAt:{gt:localDateMinuteToUTC(date,0)},OR:[{status:{in:["CONFIRMED","COMPLETED"]}},{status:"PENDING_PAYMENT",holdUntil:{gt:now}}]},select:{startAt:true,endAt:true}});
  const slots: {startAt:string,endAt:string}[]=[];
  for (const a of availability) for (let minute=a.startMin; minute+duration<=a.endMin; minute+=30) {
    const start=localDateMinuteToUTC(date,minute), end=localDateMinuteToUTC(date,minute+duration);
    if (start.getTime()<=now.getTime()+30*60000) continue;
    if (existing.some(x=>x.startAt<end && x.endAt>start)) continue;
    slots.push({startAt:start.toISOString(),endAt:end.toISOString()});
  }
  return NextResponse.json({slots,amountVnd:profile.prices[0].amountVnd});
}
