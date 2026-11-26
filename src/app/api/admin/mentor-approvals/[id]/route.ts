import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ decision: z.enum(["APPROVED", "REJECTED"]) });

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Không có quyền." }, { status: 403 });

  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Mã hồ sơ không hợp lệ." }, { status: 400 });
  }
  let body: unknown;
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: "JSON không hợp lệ." }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Quyết định không hợp lệ." }, { status: 400 });

  try {
    // Chỉ xét duyệt Mentor đã nộp MentorIntake và còn PENDING.
    const result = await prisma.mentorProfile.updateMany({
      where: {
        id,
        approvalStatus: "PENDING",
        user: { mentorIntake: { isNot: null }, ...(parsed.data.decision === "APPROVED" ? { mentorEvidence: { isNot: null } } : {}) },
      },
      data: { approvalStatus: parsed.data.decision },
    });
    if (!result.count) {
      return NextResponse.json(
        { error: "Không tìm thấy hồ sơ đang chờ duyệt hoặc Mentor chưa hoàn thành onboarding." },
        { status: 409 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("PATCH /api/admin/mentor-approvals/[id] failed", error);
    return NextResponse.json({ error: "Không thể cập nhật hồ sơ. Kiểm tra kết nối database." }, { status: 500 });
  }
}
