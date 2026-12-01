import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { verifyCallback } from "@/lib/vnpay";
export async function GET(req:Request){
 await connection();
 const params=new URL(req.url).searchParams;
 const ref=params.get("vnp_TxnRef");
 const user=await currentUser();
 if(!user||user.role!=="MENTEE"||!ref||!verifyCallback(params))return NextResponse.redirect(new URL("/mentee/orders?payment=verify-failed",req.url));
 const tx=await prisma.paymentTransaction.findUnique({where:{txnRef:ref},include:{order:{include:{items:{include:{booking:{select:{menteeId:true}}}}}}}});
 if(!tx||tx.order.items.some(i=>i.booking.menteeId!==user.id))return NextResponse.redirect(new URL("/mentee/orders?payment=unavailable",req.url));
 // Không update payment/booking qua Return URL; IPN là nguồn xác nhận.
 return NextResponse.redirect(new URL(`/mentee/payments/${tx.order.id}`,req.url));
}
