import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Phase 9.8: No payment or AI dependencies.
// The endpoint is intentionally limited to status transitions for CONFIRMED bookings.
const input = z.object({ action: z.enum(["COMPLETE", "CANCEL"]) }).strict();
const CANCELLATION_NOTICE_MS = 12 * 60 * 60 * 1000;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await currentUser();
    if (!user || (user.role !== "MENTEE" && user.role !== "MENTOR")) {
      return NextResponse.json({ error: "Bạn cần đăng nhập bằng tài khoản Mentee hoặc Mentor." }, { status: 403 });
    }

    const { id } = await context.params;
    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json({ error: "Mã buổi học không hợp lệ." }, { status: 400 });
    }
    const body = input.safeParse(await request.json().catch(() => null));
    if (!body.success) {
      return NextResponse.json({ error: "Thao tác không hợp lệ." }, { status: 400 });
    }

    const booking = await prisma.booking.findUnique({
      where: { id },
      select: { id: true, menteeId: true, mentorId: true, status: true, startAt: true, endAt: true },
    });
    // Do not expose whether an unrelated booking exists.
    if (!booking || (user.id !== booking.menteeId && user.id !== booking.mentorId)) {
      return NextResponse.json({ error: "Không tìm thấy buổi học thuộc tài khoản của bạn." }, { status: 404 });
    }

    if (booking.status !== "CONFIRMED") {
      return NextResponse.json({ error: "Chỉ buổi học đã xác nhận mới có thể hoàn thành hoặc hủy." }, { status: 409 });
    }

    // Không cho hủy tự động sau khi thu tiền nếu chưa tích hợp Refund VNPAY.
    // Tránh Booking CANCELLED nhưng PaymentOrder vẫn PAID mà không hoàn tiền.
    if (body.data.action === "CANCEL") {
      const paid = await prisma.paymentOrderItem.findFirst({
        where: { bookingId: booking.id, order: { status: "PAID" } },
        select: { id: true },
      });
      if (paid) return NextResponse.json({
        error: "Buổi học đã thanh toán. Chức năng hoàn tiền chưa được kích hoạt; vui lòng liên hệ Admin để xử lý theo chính sách.",
      }, { status: 409 });
    }

    const now = new Date();
    let nextStatus: "COMPLETED" | "CANCELLED";
    if (body.data.action === "COMPLETE") {
      if (user.role !== "MENTOR" || user.id !== booking.mentorId) {
        return NextResponse.json({ error: "Chỉ Mentor của buổi học mới có quyền xác nhận hoàn thành." }, { status: 403 });
      }
      if (booking.endAt.getTime() > now.getTime()) {
        return NextResponse.json({ error: "Chỉ có thể hoàn thành buổi học khi thời gian dự kiến đã kết thúc." }, { status: 409 });
      }
      nextStatus = "COMPLETED";
    } else {
      if (booking.startAt.getTime() - now.getTime() < CANCELLATION_NOTICE_MS) {
        return NextResponse.json({ error: "Chỉ có thể hủy lịch trước giờ bắt đầu ít nhất 12 tiếng. Hãy liên hệ trực tiếp bên còn lại nếu cần hỗ trợ." }, { status: 409 });
      }
      nextStatus = "CANCELLED";
    }

    // Conditional update prevents double submit / races with other status changes.
    const changed = await prisma.booking.updateMany({
      where: {
        id,
        status: "CONFIRMED",
        ...(nextStatus === "COMPLETED" ? { endAt: { lte: now } } : { startAt: { gte: new Date(now.getTime() + CANCELLATION_NOTICE_MS) } }),
      },
      data: { status: nextStatus },
    });
    if (changed.count !== 1) {
      return NextResponse.json({ error: "Trạng thái hoặc thời gian buổi học đã thay đổi. Hãy tải lại trang." }, { status: 409 });
    }
    const updated = await prisma.booking.findUniqueOrThrow({
      where: { id }, select: { id: true, status: true, updatedAt: true },
    });
    return NextResponse.json({ booking: updated, message: nextStatus === "COMPLETED" ? "Đã hoàn thành buổi học." : "Đã hủy lịch học." }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("PATCH /api/bookings/[id]/status", error);
    return NextResponse.json({ error: "Không thể cập nhật buổi học. Vui lòng thử lại." }, { status: 500 });
  }
}
