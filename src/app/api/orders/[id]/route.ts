import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cancelPendingOrder, expirePendingOrder } from "@/lib/order-lifecycle";

type Context = { params: Promise<{ id: string }> };
const bookingSelect = { id: true, startAt: true, endAt: true, duration: true,
  amountVnd: true, status: true, holdUntil: true,
  mentor: { select: { fullName: true } } } as const;

export async function GET(_req: Request, { params }: Context) {
  await connection();
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Bạn cần đăng nhập" }, { status: 401 });
  if (user.role !== "MENTEE") return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(id)) return NextResponse.json({ error: "Mã đơn không hợp lệ" }, { status: 400 });
  try {
    await expirePendingOrder(id, user.id);
    const order = await prisma.paymentOrder.findFirst({
      where: { id, OR: [{ booking: { is: { menteeId: user.id } } },
        { items: { some: { booking: { menteeId: user.id } } } }] },
      include: { booking: { select: bookingSelect }, items: { include: { booking: { select: bookingSelect } } } },
    });
    if (!order) return NextResponse.json({ error: "Không tìm thấy đơn hàng" }, { status: 404 });
    const bookings = order.items.length ? order.items.map(i => i.booking) : order.booking ? [order.booking] : [];
    bookings.sort((a,b)=>a.startAt.getTime()-b.startAt.getTime());
    return NextResponse.json({ order: { id: order.id, status: order.status,
      amountVnd: order.amountVnd, createdAt: order.createdAt, bookings,
      holdUntil: bookings.length ? new Date(Math.min(...bookings.map(b=>b.holdUntil.getTime()))) : null } });
  } catch (e) {
    console.error("GET order detail", e);
    return NextResponse.json({ error: "Không tải được đơn hàng" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Context) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Bạn cần đăng nhập" }, { status: 401 });
  if (user.role !== "MENTEE") return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(id)) return NextResponse.json({ error: "Mã đơn không hợp lệ" }, { status: 400 });
  try {
    await expirePendingOrder(id, user.id);
    const result = await cancelPendingOrder(id, user.id);
    return NextResponse.json(result.status === 200 ? { ok: true } : { error: result.error }, { status: result.status });
  } catch (e) {
    console.error("DELETE order", e);
    return NextResponse.json({ error: "Không thể hủy đơn. Hãy tải lại trang." }, { status: 500 });
  }
}
