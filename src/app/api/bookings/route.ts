import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vnDateParts } from "@/lib/booking-time";
const schema=z.object({mentorId:z.string().uuid(),startAt:z.string().datetime({offset:true}),duration:z.union([z.literal(30),z.literal(60)])});
export async function GET(){
 const user=await currentUser();
 if(!user || user.role==="ADMIN") return NextResponse.json({error:"Không có quyền"},{status:403});
 const bookings=await prisma.booking.findMany({where:user.role==="MENTEE"?{menteeId:user.id}:{mentorId:user.id},include:{order:true,mentor:{select:{fullName:true}},mentee:{select:{fullName:true}}},orderBy:{startAt:"desc"},take:100});
 return NextResponse.json({bookings});
}
export async function POST(req:Request){
 const user=await currentUser();
 if(user?.role!=="MENTEE") return NextResponse.json({error:"Chỉ Mentee được đặt lịch"},{status:403});
 const parsed=schema.safeParse(await req.json().catch(()=>null));
 if(!parsed.success)return NextResponse.json({error:"Thông tin đặt lịch không hợp lệ"},{status:400});
 const {mentorId,duration}=parsed.data;
 const start=new Date(parsed.data.startAt),end=new Date(start.getTime()+duration*60000), now=new Date();
 if(start.getTime()<=now.getTime()+30*60000 || start.getTime()>now.getTime()+60*86400000) return NextResponse.json({error:"Chỉ được đặt trước 30 phút đến 60 ngày"},{status:400});
 const local=vnDateParts(start);
 if(local.minutes%30!==0 || vnDateParts(end).date!==local.date)return NextResponse.json({error:"Giờ bắt đầu phải tròn 30 phút, không qua ngày"},{status:400});
 const result=await prisma.$transaction(async tx=>{
   // Khóa theo Mentor để chống hai request đồng thời giữ cùng một chỗ.
   await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${mentorId}))`;
   const mentor=await tx.mentorProfile.findUnique({where:{userId:mentorId},include:{user:true,prices:{where:{duration,isActive:true}}}});
   if(!mentor || mentor.approvalStatus!=="APPROVED" || mentor.user.status!=="ACTIVE" || !mentor.prices.length)return {error:"Mentor chưa đủ điều kiện nhận booking",status:400};
   const accepted=await tx.connectionRequest.findFirst({where:{menteeId:user.id,mentorId,status:"ACCEPTED"},select:{id:true}});
   if(!accepted)return {error:"Mentor chưa chấp nhận yêu cầu kết nối",status:403};
   const available=await tx.mentorAvailability.findFirst({where:{mentorId:mentor.id,dayOfWeek:local.dayOfWeek,startMin:{lte:local.minutes},endMin:{gte:local.minutes+duration}}});
   if(!available)return {error:"Ngoài lịch rảnh Mentor",status:409};
   const overlap=await tx.booking.findFirst({where:{mentorId,startAt:{lt:end},endAt:{gt:start},OR:[{status:{in:["CONFIRMED","COMPLETED"]}},{status:"PENDING_PAYMENT",holdUntil:{gt:now}}]},select:{id:true}});
   if(overlap)return {error:"Khung giờ đã có người đặt, hãy chọn giờ khác",status:409};
   const menteeOverlap=await tx.booking.findFirst({where:{menteeId:user.id,startAt:{lt:end},endAt:{gt:start},OR:[{status:{in:["CONFIRMED","COMPLETED"]}},{status:"PENDING_PAYMENT",holdUntil:{gt:now}}]},select:{id:true}});
   if(menteeOverlap)return {error:"Bạn đã có lịch trùng giờ",status:409};
   const booking=await tx.booking.create({data:{menteeId:user.id,mentorId,startAt:start,endAt:end,duration,amountVnd:mentor.prices[0].amountVnd,holdUntil:new Date(now.getTime()+15*60000),order:{create:{amountVnd:mentor.prices[0].amountVnd}}},include:{order:true}});
   return {ok:true,bookingId:booking.id,orderId:booking.order?.id,holdUntil:booking.holdUntil};
 });
 return NextResponse.json(result,{status:"error" in result?result.status:201});
}
