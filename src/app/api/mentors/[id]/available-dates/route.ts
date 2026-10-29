import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { localDateMinuteToUTC, vnDateParts } from "@/lib/booking-time";
export async function GET(req:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params,duration=Number(new URL(req.url).searchParams.get("duration")??60);
 if(![30,60].includes(duration))return NextResponse.json({error:"Thời lượng không hợp lệ"},{status:400});
 const mentor=await prisma.mentorProfile.findUnique({where:{userId:id},include:{user:{select:{status:true}},prices:{where:{duration,isActive:true}}}});
 if(!mentor||mentor.approvalStatus!=="APPROVED"||mentor.user.status!=="ACTIVE"||!mentor.prices.length)return NextResponse.json({error:"Mentor chưa mở lịch hoặc giá"},{status:404});
 const now=new Date(),today=vnDateParts(now).date,limit=new Date(now.getTime()+60*86400000);
 const last=vnDateParts(limit).date;
 const [availabilities,busy]=await Promise.all([
  prisma.mentorDateAvailability.findMany({where:{mentorId:mentor.id,date:{gte:today,lte:last}}}),
  prisma.booking.findMany({where:{mentorId:id,startAt:{lt:localDateMinuteToUTC(last,1440)},endAt:{gt:localDateMinuteToUTC(today,0)},OR:[{status:{in:["CONFIRMED","COMPLETED"]}},{status:"PENDING_PAYMENT",holdUntil:{gt:now}}]},select:{startAt:true,endAt:true}})
 ]);
 const dates:string[]=[];
 for(const date of [...new Set(availabilities.map(s=>s.date))].sort()){
  const windows=availabilities.filter(s=>s.date===date);
  let found=false;
  for(const w of windows){for(let min=w.startMin;min+duration<=w.endMin;min+=30){
   const start=localDateMinuteToUTC(date,min),end=localDateMinuteToUTC(date,min+duration);
   if(start.getTime()<=now.getTime()+30*60000||start>limit)continue;
   if(busy.some(b=>b.startAt<end&&b.endAt>start))continue;
   found=true;break;
  }if(found)break;}
  if(found)dates.push(date);
 }
 return NextResponse.json({dates,amountVnd:mentor.prices[0].amountVnd});
}
