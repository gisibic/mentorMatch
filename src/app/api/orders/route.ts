import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET() {
  await connection();
  const user = await currentUser();
  if (user?.role !== "MENTEE") return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  try {
    const bookings = await prisma.booking.findMany({
      where: { menteeId: user.id },
      select: { id: true, startAt: true, endAt: true, duration: true, status: true, amountVnd: true, orderItem: { select: { orderId: true } },
        mentor: { select: { fullName: true } } },
      orderBy: { startAt: "desc" }, take: 200,
    });
    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("GET /api/orders", error instanceof Error ? error.name : "UNKNOWN");
    return NextResponse.json({ error: "Không tải được lịch học" }, { status: 500 });
  }
}
