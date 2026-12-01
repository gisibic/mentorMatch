import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { localDateMinuteToUTC, validDay, vnDateParts } from "@/lib/booking-time";

const interval = z.object({ startMin: z.number().int().min(0).max(1410), endMin: z.number().int().min(30).max(1440) })
 .refine(s => s.startMin < s.endMin && s.startMin % 30 === 0 && s.endMin % 30 === 0);
const payload = z.object({ date: z.string().refine(validDay), slots: z.array(interval).max(36) });
async function owner() {
 const user = await currentUser();
 if (user?.role !== "MENTOR") return { error: "Chỉ Mentor được quản lý lịch", status: 403 } as const;
 const profile = await prisma.mentorProfile.findUnique({ where: { userId: user.id } });
 if (!profile) return { error: "Chưa có hồ sơ Mentor", status: 404 } as const;
 return { user, profile };
}
export async function GET(req: Request) {
 await connection();
 const auth = await owner();
 if ("error" in auth) return NextResponse.json({error: auth.error},{status: auth.status});
 const u = new URL(req.url);
 const from = u.searchParams.get("from") ?? vnDateParts(new Date()).date;
 const to = u.searchParams.get("to") ?? from;
 if (!validDay(from) || !validDay(to) || from > to || Date.parse(to) - Date.parse(from) > 93*86400000)
  return NextResponse.json({error:"Khoảng ngày không hợp lệ (tối đa 93 ngày)"},{status:400});
 const slots = await prisma.mentorDateAvailability.findMany({where:{mentorId:auth.profile.id,date:{gte:from,lte:to}},orderBy:[{date:"asc"},{startMin:"asc"}],select:{date:true,startMin:true,endMin:true}});
 return NextResponse.json({ slots });
}
export async function PUT(req: Request) {
 const auth = await owner();
 if ("error" in auth) return NextResponse.json({error: auth.error},{status: auth.status});
 const data = payload.safeParse(await req.json().catch(()=>null));
 if (!data.success) return NextResponse.json({error:"Ngày/khung giờ không hợp lệ, mỗi ô 30 phút"},{status:400});
 const {date} = data.data;
 const now = new Date();
 if (date < vnDateParts(now).date || Date.parse(date) > Date.now() + 180*86400000)
  return NextResponse.json({error:"Chỉ sửa lịch từ hôm nay đến 180 ngày tới"},{status:400});
 const sorted=[...data.data.slots].sort((a,b)=>a.startMin-b.startMin);
 for(let i=1;i<sorted.length;i++) if(sorted[i].startMin<sorted[i-1].endMin)
  return NextResponse.json({error:"Các khung giờ không được chồng nhau"},{status:400});
 const begin=localDateMinuteToUTC(date,0),end=localDateMinuteToUTC(date,1440);
 // Giữ an toàn: không cho xóa giờ rảnh đã có Booking xác nhận / hold còn hiệu lực.
 const result=await prisma.$transaction(async tx=>{
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${auth.user.id}))`;
  const bookings=await tx.booking.findMany({where:{mentorId:auth.user.id,startAt:{lt:end},endAt:{gt:begin},OR:[{status:{in:["CONFIRMED","COMPLETED"]}},{status:"PENDING_PAYMENT",holdUntil:{gt:now}}]},select:{startAt:true,endAt:true}});
  for(const b of bookings){
   const start=vnDateParts(b.startAt).minutes,stop=vnDateParts(b.endAt).minutes;
   if(!sorted.some(s=>s.startMin<=start && s.endMin>=stop)) return {error:"Không thể xóa hoặc thu hẹp giờ đang có người đặt. Hãy giữ khung giờ đó.",status:409};
  }
  await tx.mentorDateAvailability.deleteMany({where:{mentorId:auth.profile.id,date}});
  if(sorted.length) await tx.mentorDateAvailability.createMany({data:sorted.map(s=>({mentorId:auth.profile.id,date,...s}))});
  return {ok:true,slots:sorted};
 });
 return NextResponse.json(result,{status:"error" in result?result.status:200});
}
