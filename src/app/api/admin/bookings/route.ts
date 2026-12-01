import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await connection();
  const user = await currentUser();
  if (user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  }
  try {
    const [bookings, totalBookings, confirmedBookings, completedBookings, cancelledBookings] = await Promise.all([
      prisma.booking.findMany({
        select: { id: true, startAt: true, endAt: true, duration: true, status: true, mentee: { select: { fullName: true } }, mentor: { select: { fullName: true } } },
        orderBy: { createdAt: "desc" }, take: 200,
      }),
      prisma.booking.count(),
      prisma.booking.count({ where: { status: "CONFIRMED" } }),
      prisma.booking.count({ where: { status: "COMPLETED" } }),
      prisma.booking.count({ where: { status: "CANCELLED" } }),
    ]);
    return NextResponse.json({ bookings, totalBookings, confirmedBookings, completedBookings, cancelledBookings }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("GET /api/admin/bookings", error);
    return NextResponse.json({ error: "Không thể tải danh sách lịch học." }, { status: 500 });
  }
}
