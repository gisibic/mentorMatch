import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET(){
 await connection();
 const user=await currentUser();if(user?.role!=="ADMIN")return NextResponse.json({error:"Không có quyền"},{status:403});
 const orders=await prisma.paymentOrder.findMany({take:100,orderBy:{createdAt:"desc"},include:{items:{include:{booking:{select:{id:true,startAt:true,mentorId:true,menteeId:true}}}},transactions:{orderBy:{createdAt:"desc"},take:3}}});
 return NextResponse.json({orders:orders.map(o=>({id:o.id,amountVnd:o.amountVnd,status:o.status,createdAt:o.createdAt,bookingCount:o.items.length,bookingIds:o.items.map(i=>i.bookingId),transactions:o.transactions.map(t=>({txnRef:t.txnRef,status:t.status,responseCode:t.responseCode,createdAt:t.createdAt}))}))},{headers:{"Cache-Control":"no-store"}});
}
