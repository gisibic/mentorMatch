import { hasCompletedMenteeOnboarding } from "@/lib/mentee-onboarding";
import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function overlap(wanted: string[], offered: string[], weight: number) {
  if (!wanted.length) return 0;
  return Math.round(weight * wanted.filter(x => offered.includes(x)).length / wanted.length);
}

// Matching dành cho phiên bản chưa tích hợp thanh toán: không yêu cầu MentorPricing.
export async function GET(request: Request) {
  await connection();
  const user = await currentUser();
  if (user?.role !== "MENTEE") return NextResponse.json({ error: "Chỉ Mentee được xem gợi ý." }, { status: 403 });
  if (!await hasCompletedMenteeOnboarding(user.id)) return NextResponse.json({error:"Hãy hoàn thành hồ sơ học tập trước khi dùng tính năng này."},{status:403});
  const params = new URL(request.url).searchParams;
  const q = (params.get("q") ?? "").trim().slice(0, 80);
  const skill = params.get("skill") || "";
  const area = params.get("area") || "";
  const teachingLevel = params.get("teachingLevel") || "";
  const englishLevel = params.get("englishLevel") || "";
  const minExpStr = params.get("minExperience") || "";
  const minExperience = minExpStr ? Number(minExpStr) : 0;
  if (!Number.isInteger(minExperience) || minExperience < 0 || minExperience > 80)
    return NextResponse.json({ error: "Kinh nghiệm không hợp lệ" }, { status: 400 });
  try {
    const [mentee, intake, profiles] = await Promise.all([
      prisma.menteeProfile.findUnique({ where: { userId: user.id } }),
      prisma.menteeIntake.findUnique({ where: { userId: user.id } }),
      prisma.mentorProfile.findMany({
        where: {
          approvalStatus: "APPROVED",
          experienceYears: { gte: minExperience },
          user: { is: { role: "MENTOR", status: "ACTIVE",
            ...(q ? { OR: [
              { fullName: { contains: q, mode: "insensitive" as const } },
              { mentorIntake: { is: { introduction: { contains: q, mode: "insensitive" as const } } } },
            ] } : {}),
            ...((skill || area || teachingLevel || englishLevel) ? { mentorIntake: { is: {
              ...(skill ? { skills: { has: skill } } : {}),
              ...(area ? { focusAreas: { has: area } } : {}),
              ...(teachingLevel ? { teachingLevels: { has: teachingLevel } } : {}),
              ...(englishLevel ? { englishLevel } : {}),
            } } } : {}),
          } },
        },
        include: {
          user: { select: { fullName: true, mentorIntake: true } },
          topics: { include: { topic: true } },
        },
        take: 200,
      }),
    ]);
    const mentors = profiles.map(p => {
      const mi = p.user.mentorIntake;
      const reasons: string[] = [];
      let score = 0;
      if (intake) {
        const skills = overlap(intake.targetSkills, mi?.skills ?? [], 35);
        const areas = overlap(intake.focusAreas, mi?.focusAreas ?? [], 30);
        const level = mi?.teachingLevels.includes(mentee?.currentLevel ?? "") ? 15 : 0;
        const styles = overlap(intake.learningStyles, mi?.teachingStyles ?? [], 10);
        const experience = Math.min(10, Math.round(p.experienceYears * 2));
        score = skills + areas + level + styles + experience;
        if (skills) reasons.push("Kỹ năng phù hợp nhu cầu của bạn");
        if (areas) reasons.push("Lĩnh vực học tập phù hợp");
        if (level) reasons.push("Có thể hướng dẫn trình độ hiện tại của bạn");
        if (styles) reasons.push("Phong cách hướng dẫn phù hợp");
      } else {
        // Mentee chưa hoàn tất intake: ưu tiên kỹ năng được Mentor cập nhật và kinh nghiệm.
        score = Math.min(70, (mi?.skills.length ?? 0) * 10) + Math.min(30, p.experienceYears * 3);
        reasons.push("Hoàn thành hồ sơ học tập để nhận gợi ý chính xác hơn");
      }
      return {
        id: p.userId, name: p.user.fullName,
        bio: mi?.introduction || p.bio || "", experienceYears: p.experienceYears,
        englishLevel: mi?.englishLevel ?? null,
        skills: mi?.skills ?? [], focusAreas: mi?.focusAreas ?? [],
        teachingLevels: mi?.teachingLevels ?? [], teachingStyles: mi?.teachingStyles ?? [],
        topics: p.topics.map(t => ({ id: t.topic.id, name: t.topic.name })),
        score, reasons, matchingVersion: "no-payment-v3",
      };
    }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, "vi")).slice(0, 5);
    return NextResponse.json({ mentors, total: mentors.length, totalPages: 1,
      scoringNote: "Matching không dùng học phí: kỹ năng 35%, lĩnh vực 30%, trình độ 15%, phong cách 10%, kinh nghiệm 10%." },
      { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Mentor recommendations error", error);
    return NextResponse.json({ error: "Không tải được gợi ý Mentor" }, { status: 500 });
  }
}
