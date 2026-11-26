import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET() {
  const user=await currentUser();
  if(user?.role!=="ADMIN")return NextResponse.json({error:"Không có quyền"},{status:403});
  try {
    const [bookings,totalBookings,confirmedBookings]=await Promise.all([
      prisma.booking.findMany({select:{id:true,startAt:true,endAt:true,duration:true,status:true,mentee:{select:{fullName:true}},mentor:{select:{fullName:true}}},orderBy:{createdAt:"desc"},take:200}),
      prisma.booking.count(), prisma.booking.count({where:{status:"CONFIRMED"}}),
    ]);
    return NextResponse.json({bookings,totalBookings,confirmedBookings});
  }catch(error){console.error("Admin bookings",error);return NextResponse.json({error:"Không tải được lịch"},{status:500});}
}
