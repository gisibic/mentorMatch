import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Trả về các đơn của Mentee, hỗ trợ cả đơn Phase 5 (1 booking)
// và đơn Phase 5.1 (nhiều booking trong PaymentOrderItem).
export async function GET() {
  const user = await currentUser();
  if (user?.role !== "MENTEE") {
    return NextResponse.json({ error: "Chỉ Mentee được xem đơn hàng của mình" }, { status: 403 });
  }
  try {
    const orders = await prisma.paymentOrder.findMany({
      where: { OR: [
        { booking: { is: { menteeId: user.id } } },
        { items: { some: { booking: { menteeId: user.id } } } },
      ] },
      include: {
        booking: { select: {
          id: true, startAt: true, endAt: true, duration: true,
          amountVnd: true, status: true, holdUntil: true,
          mentor: { select: { fullName: true } },
        } },
        items: { include: { booking: { select: {
          id: true, startAt: true, endAt: true, duration: true,
          amountVnd: true, status: true, holdUntil: true,
          mentor: { select: { fullName: true } },
        } } }, orderBy: { booking: { startAt: "asc" } } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    const normalized = orders.map(order => ({
      id: order.id, status: order.status, amountVnd: order.amountVnd,
      createdAt: order.createdAt,
      bookings: order.items.length > 0
        ? order.items.map(item => item.booking)
        : order.booking ? [order.booking] : [],
    }));
    return NextResponse.json({ orders: normalized });
  } catch (error) {
    console.error("GET /api/orders", error);
    return NextResponse.json({ error: "Không tải được đơn hàng" }, { status: 500 });
  }
}
