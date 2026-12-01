import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET(){
 await connection();
 const user=await currentUser();if(user?.role!=="MENTOR")return NextResponse.json({error:"Không có quyền"},{status:403});
 const items=await prisma.paymentOrderItem.findMany({where:{booking:{mentorId:user.id},order:{status:"PAID"}},include:{booking:{select:{id:true,startAt:true,status:true,amountVnd:true}},order:{select:{id:true,status:true}}},take:200,orderBy:{booking:{startAt:"desc"}}});
 const grossPaid=items.reduce((n,i)=>n+i.booking.amountVnd,0);
 // Chưa có chính sách phí và payout: không đưa ra số dư được rút.
 return NextResponse.json({grossPaidVnd:grossPaid,completedGrossVnd:items.filter(i=>i.booking.status==="COMPLETED").reduce((n,i)=>n+i.booking.amountVnd,0),currency:"VND",payoutStatus:"NOT_IMPLEMENTED",items:items.map(i=>({bookingId:i.booking.id,orderId:i.order.id,amountVnd:i.booking.amountVnd,bookingStatus:i.booking.status,startAt:i.booking.startAt}))},{headers:{"Cache-Control":"no-store"}});
}
