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
    // Không tự sửa Mentor đã được duyệt từ trước. Chỉ chặn quyết định duyệt MỚI
    // khi hồ sơ thiếu mô tả bắt buộc; Mentor có thể bổ sung thông tin qua onboarding.
    if (parsed.data.decision === "APPROVED") {
      const application = await prisma.mentorProfile.findUnique({
        where: { id },
        select: {
          approvalStatus: true,
          user: { select: {
            mentorIntake: { select: { englishEvidence: true } },
            mentorEvidence: { select: { id: true } },
          } },
        },
      });
      if (application?.approvalStatus === "PENDING" &&
          (!application.user.mentorIntake?.englishEvidence?.trim() || !application.user.mentorEvidence)) {
        return NextResponse.json({ error: "Mentor cần bổ sung mô tả chứng chỉ hoặc kinh nghiệm và tệp minh chứng trước khi được duyệt." }, { status: 409 });
      }
    }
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
