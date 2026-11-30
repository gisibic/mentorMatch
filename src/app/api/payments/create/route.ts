import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createPayUrl, configured } from "@/lib/vnpay";
import { z } from "zod";
const payloadSchema=z.object({orderId:z.string().uuid()});
export async function POST(request:Request) {
 const user=await currentUser();
 if(user?.role!=="MENTEE")return NextResponse.json({error:"Chỉ Mentee có thể thanh toán"},{status:403});
 if(!configured())return NextResponse.json({error:"Chưa cấu hình VNPAY Sandbox"},{status:503});
 const input=payloadSchema.safeParse(await request.json().catch(()=>null));
 if(!input.success)return NextResponse.json({error:"Mã đơn hàng không hợp lệ"},{status:400});
 try {
  const result=await prisma.$transaction(async tx=>{
   await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${input.data.orderId}))`;
   const order=await tx.paymentOrder.findUnique({where:{id:input.data.orderId},include:{items:{include:{booking:true}},transactions:{orderBy:{createdAt:"desc"}}}});
   if(!order||order.items.length===0||order.items.some(i=>i.booking.menteeId!==user.id))return {error:"Không tìm thấy đơn hàng",status:404};
   if(order.status!=="PENDING")return {error:"Đơn hàng không còn chờ thanh toán",status:409};
   const expiry=order.items.reduce((d,i)=>i.booking.holdUntil<d?i.booking.holdUntil:d,order.items[0].booking.holdUntil);
   if(expiry<=new Date()||order.items.some(i=>i.booking.status!=="PENDING_PAYMENT"))return {error:"Giữ chỗ đã hết hạn. Vui lòng đặt lại lịch.",status:409};
   const existing=order.transactions.find(t=>t.status==="PENDING"&&t.expiresAt>new Date());
   if(existing)return {url:existing.paymentUrl,orderId:order.id};
   const createdAt=new Date(); const txnRef=randomUUID().replace(/-/g,"");
   const rawIp=request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"127.0.0.1";
   const clientIp=/^[0-9a-fA-F.:]{3,45}$/.test(rawIp)?rawIp:"127.0.0.1";
   const url=createPayUrl({txnRef,amountVnd:order.amountVnd,createdAt,expiresAt:expiry,clientIp});
   await tx.paymentTransaction.create({data:{orderId:order.id,txnRef,amountVnd:order.amountVnd,paymentUrl:url,createdAt,expiresAt:expiry}});
   return {url,orderId:order.id};
  });
  if("error" in result)return NextResponse.json({error:result.error},{status:result.status});
  return NextResponse.json(result,{headers:{"Cache-Control":"no-store"}});
 }catch(e){console.error("PAYMENT_CREATE_FAILED",e instanceof Error?e.name:"UNKNOWN");return NextResponse.json({error:"Không thể mở VNPAY, vui lòng thử lại"},{status:500});}
}
