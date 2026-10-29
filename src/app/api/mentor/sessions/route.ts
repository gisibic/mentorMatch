import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET() {
  const user = await currentUser();
  if (user?.role !== "MENTOR") return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  try {
    const bookings = await prisma.booking.findMany({
      where: { mentorId: user.id },
      select: { id: true, startAt: true, endAt: true, duration: true,
        amountVnd: true, status: true, holdUntil: true,
        mentee: { select: { fullName: true } },
        order: { select: { id: true, status: true } },
        orderItem: { select: { order: { select: { id: true, status: true } } } },
      },
      orderBy: { startAt: "desc" }, take: 200,
    });
    return NextResponse.json({ bookings: bookings.map(b => ({
      ...b, paymentOrder: b.orderItem?.order ?? b.order ?? null,
      order: undefined, orderItem: undefined,
    })) });
  } catch (error) {
    console.error("GET /api/mentor/sessions", error);
    return NextResponse.json({ error: "Không tải được lịch dạy" }, { status: 500 });
  }
}
