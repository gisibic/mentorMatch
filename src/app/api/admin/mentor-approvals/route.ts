import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await connection();
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Không có quyền." }, { status: 403 });

  try {
    // Phase 8+: MentorIntake là hồ sơ onboarding được gửi để xét duyệt.
    // Không lọc theo MentorProfile.bio vì trường này có thể chưa được điền.
    const mentors = await prisma.mentorProfile.findMany({
      where: { approvalStatus: "PENDING", user: { mentorIntake: { isNot: null } } },
      select: {
        id: true,
        bio: true,
        experienceYears: true,
        maxMentees: true,
        createdAt: true,
        user: {
          select: {
            fullName: true,
            email: true,
            mentorEvidence: { select: { fileName: true, mimeType: true } },
            mentorIntake: {
              select: {
                englishLevel: true,
                englishEvidence: true,
                skills: true,
                focusAreas: true,
                teachingLevels: true,
                teachingStyles: true,
                introduction: true,
                submittedAt: true,
                userId: true,
              },
            },
          },
        },
        topics: { select: { topic: { select: { name: true } } } },
      },
      orderBy: { updatedAt: "asc" },
    });
    return NextResponse.json({ mentors }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("GET /api/admin/mentor-approvals failed", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách Mentor. Kiểm tra PostgreSQL, Prisma migrations và Terminal." },
      { status: 500 },
    );
  }
}
