import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET() {
  const user = await currentUser();
  if (user?.role !== "ADMIN") return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  try {
    const [bookings, totalBookings, pendingOrders] = await Promise.all([
      prisma.booking.findMany({
        select: { id: true, startAt: true, duration: true, amountVnd: true,
          status: true, holdUntil: true, mentee: { select: { fullName: true } },
          mentor: { select: { fullName: true } },
          order: { select: { id: true, status: true } },
          orderItem: { select: { order: { select: { id: true, status: true } } } },
        }, orderBy: { createdAt: "desc" }, take: 200,
      }),
      prisma.booking.count(),
      prisma.paymentOrder.count({ where: { status: "PENDING" } }),
    ]);
    return NextResponse.json({ totalBookings, pendingOrders,
      bookings: bookings.map(b => ({
        ...b, paymentOrder: b.orderItem?.order ?? b.order ?? null,
        order: undefined, orderItem: undefined,
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/bookings", error);
    return NextResponse.json({ error: "Không tải được dữ liệu đặt lịch" }, { status: 500 });
  }
}
