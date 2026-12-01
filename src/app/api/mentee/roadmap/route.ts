import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { aiConfigured, generateStructuredAdvice } from "@/lib/ai-provider";
import {
  ROADMAP_INSTRUCTIONS, buildProfileRoadmap, profileFingerprint,
  validateRoadmap, type RoadmapFacts,
} from "@/lib/learning-roadmap";

const headers = { "Cache-Control": "no-store" };

async function checkMentee() {
  const user = await currentUser();
  return user?.role === "MENTEE" ? user : null;
}

async function getSaved(menteeId: string) {
  return prisma.learningRoadmap.findUnique({
    where: { menteeId },
    include: { weeks: { orderBy: { weekNumber: "asc" } } },
  });
}

async function getBookings(menteeId: string) {
  return prisma.booking.findMany({
    where: { menteeId, status: { in: ["CONFIRMED", "COMPLETED"] } },
    select: { id: true, startAt: true, endAt: true, status: true, mentor: { select: { fullName: true } } },
    orderBy: { startAt: "desc" }, take: 100,
  });
}

export async function GET() {
  await connection();
  const user = await checkMentee();
  if (!user) return NextResponse.json({ error: "Chỉ Mentee được xem lộ trình." }, { status: 403 });
  const [roadmap, bookings, intake] = await Promise.all([
    getSaved(user.id), getBookings(user.id), prisma.menteeIntake.findUnique({ where: { userId: user.id }, select: { id: true } }),
  ]);
  return NextResponse.json({ roadmap, bookings, hasIntake: Boolean(intake) }, { headers });
}

export async function POST(request: Request) {
  const user = await checkMentee();
  if (!user) return NextResponse.json({ error: "Chỉ Mentee được tạo lộ trình." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }
  const payload = body as Record<string, unknown>;
  const durationWeeks = payload.durationWeeks;
  if (typeof durationWeeks !== "number" || !Number.isInteger(durationWeeks) || durationWeeks < 4 || durationWeeks > 12) {
    return NextResponse.json({ error: "Hãy chọn thời lượng từ 4 đến 12 tuần." }, { status: 400 });
  }
  const [intake, profile, existing] = await Promise.all([
    prisma.menteeIntake.findUnique({ where: { userId: user.id } }),
    prisma.menteeProfile.findUnique({ where: { userId: user.id } }),
    getSaved(user.id),
  ]);
  if (!intake || !profile) {
    return NextResponse.json({ error: "Vui lòng hoàn thiện hồ sơ học tập trước khi tạo lộ trình.", needsOnboarding: true }, { status: 409 });
  }
  if (existing && Date.now() - existing.updatedAt.getTime() < 30_000) {
    return NextResponse.json({ error: "Bạn vừa tạo lộ trình. Vui lòng đợi ít nhất 30 giây trước khi tạo lại." }, { status: 429 });
  }
  if (existing && payload.replaceExisting !== true) {
    return NextResponse.json({ error: "Lộ trình đã tồn tại. Cần xác nhận thay thế lộ trình và tiến độ cũ." }, { status: 409 });
  }
  const facts: RoadmapFacts = {
    currentLevel: profile.currentLevel,
    targetLevel: intake.targetLevel,
    targetSkills: intake.targetSkills,
    focusAreas: intake.focusAreas,
    learningStyles: intake.learningStyles,
    detailGoal: intake.detailGoal.slice(0, 1500),
    weeklyHours: profile.weeklyHours,
  };
  const profileHash = profileFingerprint(facts, durationWeeks);
  let plan = buildProfileRoadmap(facts, durationWeeks);
  let source: "AI" | "PROFILE" = "PROFILE";
  if (aiConfigured()) {
    try {
      const output = await generateStructuredAdvice(ROADMAP_INSTRUCTIONS, { ...facts, durationWeeks }, { maxOutputTokens: 5600 });
      const parsed = validateRoadmap(output, durationWeeks);
      if (parsed) {
        plan = parsed;
        source = "AI";
        console.info("LEARNING_ROADMAP_AI_SUCCESS");
      } else {
        console.warn("LEARNING_ROADMAP_FALLBACK reason=INVALID_AI_SCHEMA");
      }
    } catch (error) {
      console.warn("LEARNING_ROADMAP_FALLBACK", error instanceof Error ? error.message : "AI_ERROR");
    }
  }
  try {
    // All writes happen together; no deletion of users/bookings or previous tables.
    const roadmap = await prisma.$transaction(async tx => {
      const record = await tx.learningRoadmap.upsert({
        where: { menteeId: user.id },
        create: { menteeId: user.id, title: plan.title, overview: plan.overview, durationWeeks, source, profileHash },
        update: { title: plan.title, overview: plan.overview, durationWeeks, source, profileHash },
      });
      await tx.roadmapWeek.deleteMany({ where: { roadmapId: record.id } });
      await tx.roadmapWeek.createMany({
        data: plan.weeks.map(w => ({ roadmapId: record.id, weekNumber: w.weekNumber, title: w.title, objective: w.objective, activities: w.activities })),
      });
      return tx.learningRoadmap.findUniqueOrThrow({
        where: { id: record.id }, include: { weeks: { orderBy: { weekNumber: "asc" } } },
      });
    });
    return NextResponse.json({ roadmap, source }, { headers });
  } catch (error) {
    console.error("LEARNING_ROADMAP_SAVE_ERROR", error instanceof Error ? error.name : "UNKNOWN");
    return NextResponse.json({ error: "Chưa thể lưu lộ trình. Vui lòng thử lại." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const user = await checkMentee();
  if (!user) return NextResponse.json({ error: "Không có quyền cập nhật." }, { status: 403 });
  const raw: unknown = await request.json().catch(() => null);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  const payload = raw as Record<string, unknown>;
  if (typeof payload.weekId !== "string" || !/^[0-9a-f-]{36}$/i.test(payload.weekId)) {
    return NextResponse.json({ error: "Tuần học không hợp lệ." }, { status: 400 });
  }
  const week = await prisma.roadmapWeek.findFirst({ where: { id: payload.weekId, roadmap: { menteeId: user.id } } });
  if (!week) return NextResponse.json({ error: "Không tìm thấy tuần học của bạn." }, { status: 404 });

  if (payload.action === "complete") {
    if (typeof payload.completed !== "boolean") return NextResponse.json({ error: "Trạng thái không hợp lệ." }, { status: 400 });
    const updated = await prisma.roadmapWeek.update({
      where: { id: week.id }, data: { completedAt: payload.completed ? new Date() : null },
    });
    return NextResponse.json({ week: updated }, { headers });
  }
  if (payload.action === "linkBooking") {
    let bookingId: string | null = null;
    if (payload.bookingId !== null) {
      if (typeof payload.bookingId !== "string" || !/^[0-9a-f-]{36}$/i.test(payload.bookingId)) {
        return NextResponse.json({ error: "Mã buổi học không hợp lệ." }, { status: 400 });
      }
      const booking = await prisma.booking.findFirst({
        where: { id: payload.bookingId, menteeId: user.id, status: { in: ["CONFIRMED", "COMPLETED"] } },
        select: { id: true },
      });
      if (!booking) return NextResponse.json({ error: "Buổi học không thuộc tài khoản hoặc không hợp lệ." }, { status: 403 });
      const occupied = await prisma.roadmapWeek.findFirst({ where: { bookingId: booking.id, id: { not: week.id } } });
      if (occupied) return NextResponse.json({ error: "Buổi học đã được liên kết với tuần khác." }, { status: 409 });
      bookingId = booking.id;
    }
    try {
      const updated = await prisma.roadmapWeek.update({ where: { id: week.id }, data: { bookingId } });
      return NextResponse.json({ week: updated }, { headers });
    } catch {
      return NextResponse.json({ error: "Buổi học đã được sử dụng hoặc có thay đổi đồng thời." }, { status: 409 });
    }
  }
  return NextResponse.json({ error: "Thao tác không được hỗ trợ." }, { status: 400 });
}
