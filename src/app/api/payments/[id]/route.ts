import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 await connection();
 const user=await currentUser();if(user?.role!=="MENTEE")return NextResponse.json({error:"Không có quyền"},{status:403});
 const {id}=await params;
 const order=await prisma.paymentOrder.findFirst({where:{id,items:{some:{booking:{menteeId:user.id}}}},include:{items:{include:{booking:{select:{id:true,menteeId:true,startAt:true,endAt:true,status:true}}}},transactions:{orderBy:{createdAt:"desc"},take:5}}});
 if(!order||order.items.some(i=>i.booking.menteeId!==user.id))return NextResponse.json({error:"Không tìm thấy đơn hàng"},{status:404});
 return NextResponse.json({order:{id:order.id,amountVnd:order.amountVnd,status:order.status,createdAt:order.createdAt,bookings:order.items.map(i=>i.booking),transactions:order.transactions.map(t=>({id:t.id,status:t.status,responseCode:t.responseCode,createdAt:t.createdAt}))}},{headers:{"Cache-Control":"no-store"}});
}
