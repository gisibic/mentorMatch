import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET() {
  const user = await currentUser();
  if (user?.role !== "MENTEE") return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  try {
    const bookings = await prisma.booking.findMany({
      where: { menteeId: user.id },
      select: { id: true, startAt: true, endAt: true, duration: true, status: true,
        mentor: { select: { fullName: true } } },
      orderBy: { startAt: "desc" }, take: 200,
    });
    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("GET /api/orders", error);
    return NextResponse.json({ error: "Không tải được lịch học" }, { status: 500 });
  }
}
