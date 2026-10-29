import { prisma } from "@/lib/prisma";

// Đơn cũ: PaymentOrder.bookingId; đơn multi: PaymentOrderItem[]
// Chỉ xử lý khi đơn vẫn PENDING, tránh ghi đè đơn đã PAID/CANCELLED.
export async function expirePendingOrder(orderId: string, menteeId: string) {
  const now = new Date();
  return prisma.$transaction(async (tx) => {
    const order = await tx.paymentOrder.findFirst({
      where: { id: orderId, status: "PENDING", OR: [
        { booking: { is: { menteeId } } },
        { items: { some: { booking: { menteeId } } } },
      ] },
      include: { booking: { select: { id: true, holdUntil: true } },
        items: { include: { booking: { select: { id: true, holdUntil: true } } } } },
    });
    if (!order) return false;
    const bookings = order.items.length > 0 ? order.items.map(i => i.booking) : order.booking ? [order.booking] : [];
    // Chỉ hết hạn cả đơn khi bất kỳ buổi nào hết giữ chỗ; bình thường holdUntil giống nhau.
    if (bookings.length === 0 || !bookings.some(b => b.holdUntil <= now)) return false;
    const updated = await tx.paymentOrder.updateMany({ where: { id: orderId, status: "PENDING" }, data: { status: "EXPIRED" } });
    if (updated.count !== 1) return false;
    await tx.booking.updateMany({
      where: { id: { in: bookings.map(b => b.id) }, status: "PENDING_PAYMENT" },
      data: { status: "EXPIRED" },
    });
    return true;
  });
}

export async function cancelPendingOrder(orderId: string, menteeId: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.paymentOrder.findFirst({
      where: { id: orderId, OR: [
        { booking: { is: { menteeId } } },
        { items: { some: { booking: { menteeId } } } },
      ] },
      include: { booking: { select: { id: true, holdUntil: true } },
        items: { include: { booking: { select: { id: true, holdUntil: true } } } } },
    });
    if (!order) return { status: 404, error: "Không tìm thấy đơn hàng của bạn" };
    if (order.status !== "PENDING") return { status: 409, error: "Chỉ hủy được đơn đang chờ thanh toán" };
    const bookings = order.items.length > 0 ? order.items.map(i => i.booking) : order.booking ? [order.booking] : [];
    if (bookings.length === 0 || bookings.some(b => b.holdUntil <= new Date()))
      return { status: 409, error: "Đơn đã hết hạn giữ chỗ. Hãy tải lại trang." };
    const changed = await tx.paymentOrder.updateMany({ where: { id: orderId, status: "PENDING" }, data: { status: "CANCELLED" } });
    if (changed.count !== 1) return { status: 409, error: "Trạng thái đơn đã thay đổi" };
    await tx.booking.updateMany({
      where: { id: { in: bookings.map(b => b.id) }, status: "PENDING_PAYMENT" },
      data: { status: "CANCELLED" },
    });
    return { status: 200, ok: true };
  });
}
