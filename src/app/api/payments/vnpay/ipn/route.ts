import { connection, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyCallback } from "@/lib/vnpay";
const reply=(RspCode:string,Message:string)=>NextResponse.json({RspCode,Message},{headers:{"Cache-Control":"no-store"}});
export async function GET(request:Request){
 await connection();
 const p=new URL(request.url).searchParams;
 if(!verifyCallback(p))return reply("97","Invalid signature");
 const ref=p.get("vnp_TxnRef"), amount=p.get("vnp_Amount"),merchant=p.get("vnp_TmnCode");
 if(!ref||merchant!==process.env.VNPAY_TMN_CODE)return reply("01","Order not found");
 try {
  return await prisma.$transaction(async tx=>{
   await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${ref}))`;
   const attempt=await tx.paymentTransaction.findUnique({where:{txnRef:ref},include:{order:{include:{items:{include:{booking:true}}}}}});
   if(!attempt)return reply("01","Order not found");
   if(!amount||!/^\d+$/.test(amount)||!Number.isSafeInteger(Number(amount))||Number(amount)!==attempt.amountVnd*100||attempt.order.amountVnd!==attempt.amountVnd)return reply("04","Invalid amount");
   if(attempt.status!=="PENDING")return reply("02","Order already confirmed");
   const success=p.get("vnp_ResponseCode")==="00"&&p.get("vnp_TransactionStatus")==="00";
   if(!success){
    await tx.paymentTransaction.update({where:{id:attempt.id},data:{status:"FAILED",responseCode:p.get("vnp_ResponseCode")}});
    // Giữ nguyên booking cho đến khi hết hạn để cho phép đối soát/thử lại.
    return reply("00","Confirm success");
   }
   const now=new Date();
   const valid=attempt.order.status==="PENDING"&&attempt.order.items.length>0&&attempt.order.items.every(i=>i.booking.status==="PENDING_PAYMENT"&&i.booking.holdUntil>now);
   if(!valid){
    await tx.paymentTransaction.update({where:{id:attempt.id},data:{status:"REVIEW",responseCode:"00",gatewayTxnNo:p.get("vnp_TransactionNo"),completedAt:now}});
    return reply("00","Recorded for manual reconciliation");
   }
   // Lock từng Mentor theo thứ tự để cùng cơ chế bảo vệ slot với Booking API.
   const mentors=[...new Set(attempt.order.items.map(i=>i.booking.mentorId))].sort();
   for(const id of mentors)await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${id}))`;
   await tx.paymentTransaction.update({where:{id:attempt.id},data:{status:"SUCCESS",responseCode:"00",gatewayTxnNo:p.get("vnp_TransactionNo"),completedAt:now}});
   await tx.paymentOrder.update({where:{id:attempt.order.id},data:{status:"PAID"}});
   await tx.booking.updateMany({where:{id:{in:attempt.order.items.map(i=>i.bookingId)},status:"PENDING_PAYMENT"},data:{status:"CONFIRMED"}});
   return reply("00","Confirm success");
  },{timeout:15000,maxWait:10000});
 }catch(e){console.error("VNPAY_IPN_FAILED",e instanceof Error?e.name:"UNKNOWN");return reply("99","Unknown error");}
}
