import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { localDateMinuteToUTC, validDay } from "@/lib/booking-time";
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params,url=new URL(req.url);
 const date=url.searchParams.get("date")??"",duration=Number(url.searchParams.get("duration")??60);
 if(!validDay(date)||![30,60].includes(duration))return NextResponse.json({error:"Ngày hoặc thời lượng không hợp lệ"},{status:400});
 const profile=await prisma.mentorProfile.findUnique({where:{userId:id},include:{user:{select:{status:true}},prices:{where:{duration,isActive:true}}}});
 if(!profile||profile.approvalStatus!=="APPROVED"||profile.user.status!=="ACTIVE"||!profile.prices.length)return NextResponse.json({error:"Mentor chưa sẵn sàng"},{status:404});
 const availability=await prisma.mentorDateAvailability.findMany({where:{mentorId:profile.id,date}});
 const now=new Date();
 const busy=await prisma.booking.findMany({where:{mentorId:id,startAt:{lt:localDateMinuteToUTC(date,1440)},endAt:{gt:localDateMinuteToUTC(date,0)},OR:[{status:{in:["CONFIRMED","COMPLETED"]}},{status:"PENDING_PAYMENT",holdUntil:{gt:now}}]},select:{startAt:true,endAt:true}});
 const slots:{startAt:string;endAt:string}[]=[];
 for(const a of availability)for(let min=a.startMin;min+duration<=a.endMin;min+=30){
  const start=localDateMinuteToUTC(date,min),end=localDateMinuteToUTC(date,min+duration);
  if(start.getTime()<=now.getTime()+30*60000||start.getTime()>now.getTime()+60*86400000)continue;
  if(busy.some(b=>b.startAt<end&&b.endAt>start))continue;
  slots.push({startAt:start.toISOString(),endAt:end.toISOString()});
 }
 return NextResponse.json({slots,amountVnd:profile.prices[0].amountVnd});
}
