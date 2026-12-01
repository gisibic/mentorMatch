import { connection, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Danh sách đầy đủ Mentor đã được duyệt, không phụ thuộc bảng giá/Topic cũ.
// Không sử dụng API recommendations (chỉ trả về Top 5) cho trang Xem tất cả.
export async function GET(request: Request) {
  await connection();
  try {
    const params = new URL(request.url).searchParams;
    const q = (params.get("q") ?? "").trim().slice(0, 100);
    const skill = (params.get("skill") ?? "").trim();
    const area = (params.get("area") ?? "").trim();
    const teachingLevel = (params.get("teachingLevel") ?? "").trim();
    const englishLevel = (params.get("englishLevel") ?? "").trim();
    const minExperienceRaw = params.get("minExperience") ?? "";
    const minExperience = minExperienceRaw ? Number(minExperienceRaw) : 0;
    const pageRaw = Number(params.get("page") ?? "1");
    if (!Number.isInteger(pageRaw) || pageRaw < 1 || pageRaw > 100000 || !Number.isInteger(minExperience) || minExperience < 0 || minExperience > 80) {
      return NextResponse.json({ error: "Bộ lọc không hợp lệ." }, { status: 400 });
    }
    if (englishLevel && !["B2", "C1", "C2"].includes(englishLevel)) {
      return NextResponse.json({ error: "Trình độ tiếng Anh Mentor không hợp lệ." }, { status: 400 });
    }
    if (teachingLevel && !["A1", "A2", "B1", "B2", "C1", "C2"].includes(teachingLevel)) {
      return NextResponse.json({ error: "Trình độ giảng dạy không hợp lệ." }, { status: 400 });
    }
    const intakeFilters = {
      ...(skill ? { skills: { has: skill } } : {}),
      ...(area ? { focusAreas: { has: area } } : {}),
      ...(teachingLevel ? { teachingLevels: { has: teachingLevel } } : {}),
      ...(englishLevel ? { englishLevel } : {}),
    };
    const where = {
      approvalStatus: "APPROVED" as const,
      ...(minExperience ? { experienceYears: { gte: minExperience } } : {}),
      user: {
        is: {
          role: "MENTOR" as const,
          status: "ACTIVE" as const,
          ...(q ? { OR: [
            { fullName: { contains: q, mode: "insensitive" as const } },
            { mentorIntake: { is: { introduction: { contains: q, mode: "insensitive" as const } } } },
          ] } : {}),
          ...(Object.keys(intakeFilters).length ? { mentorIntake: { is: intakeFilters } } : {}),
        },
      },
    };
    const pageSize = 24;
    const [total, profiles, approvedIntakes] = await Promise.all([
      prisma.mentorProfile.count({ where }),
      prisma.mentorProfile.findMany({
        where,
        include: {
          user: { select: { id: true, fullName: true, mentorIntake: { select: {
            englishLevel: true, introduction: true, skills: true, focusAreas: true, teachingLevels: true, teachingStyles: true,
          } } } },
          topics: { include: { topic: { select: { id: true, name: true } } } },
        },
        orderBy: [{ updatedAt: "desc" }, { userId: "asc" }],
        skip: (pageRaw - 1) * pageSize,
        take: pageSize,
      }),
      prisma.mentorIntake.findMany({
        where: { user: { is: { role: "MENTOR", status: "ACTIVE", mentor: { is: { approvalStatus: "APPROVED" } } } } },
        select: { skills: true, focusAreas: true, teachingLevels: true },
      }),
    ]);
    const uniqueSorted = (values: string[]) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi"));
    return NextResponse.json({
      mentors: profiles.map(p => ({
        id: p.userId, name: p.user.fullName,
        bio: p.user.mentorIntake?.introduction || p.bio || "",
        experienceYears: p.experienceYears,
        englishLevel: p.user.mentorIntake?.englishLevel ?? null,
        skills: p.user.mentorIntake?.skills ?? [],
        focusAreas: p.user.mentorIntake?.focusAreas ?? [],
        teachingLevels: p.user.mentorIntake?.teachingLevels ?? [],
        teachingStyles: p.user.mentorIntake?.teachingStyles ?? [],
        topics: p.topics.map(t => ({ id: t.topic.id, name: t.topic.name })),
      })),
      total,
      page: pageRaw,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      filters: {
        skills: uniqueSorted(approvedIntakes.flatMap(v => v.skills)),
        focusAreas: uniqueSorted(approvedIntakes.flatMap(v => v.focusAreas)),
        teachingLevels: uniqueSorted(approvedIntakes.flatMap(v => v.teachingLevels)),
      },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("GET /api/mentors failed", error);
    return NextResponse.json({ error: "Không tải được danh sách Mentor. Hãy kiểm tra kết nối database và log máy chủ." }, { status: 500 });
  }
}
