import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";


export async function GET() {
  await connection();
  try {
    const user = await currentUser();
    if (!user || user.role !== "MENTOR") {
      return NextResponse.json({ error: "Bạn không có quyền xem lịch dạy." }, { status: 403 });
    }

    const bookings = await prisma.booking.findMany({
      where: { mentorId: user.id },
      select: {
        id: true,
        startAt: true,
        endAt: true,
        duration: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        mentee: {
          select: {
            id: true,
            fullName: true,
            email: true,
            mentee: { select: { currentLevel: true, learningGoal: true } },
          },
        },
      },
      orderBy: { startAt: "asc" },
      take: 1000,
    });
    return NextResponse.json({ bookings }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("GET /api/mentor/sessions", error);
    return NextResponse.json({ error: "Không thể tải lịch dạy. Hãy kiểm tra kết nối cơ sở dữ liệu." }, { status: 500 });
  }
}
