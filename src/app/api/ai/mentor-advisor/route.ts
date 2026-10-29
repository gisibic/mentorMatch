import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { aiConfigured, generateStructuredAdvice } from "@/lib/ai-provider";

type Objective = "explain" | "roadmap";
const bad = (error: string, status: number) => NextResponse.json({ error }, { status });
const pickStrings = (value: unknown, max: number, length: number): string[] => Array.isArray(value) ? value.filter((v): v is string => typeof v === "string").slice(0, max).map(v => v.slice(0, length)) : [];

// Demo throttle: one request per 8 seconds per mentee in a single server process.
// Production: replace with a persistent Redis/DB rate limiter across all instances.
const lastRequest = new Map<string, number>();
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return bad("Vui lòng đăng nhập.", 401);
  if (user.role !== "MENTEE") return bad("Chỉ Mentee được sử dụng AI Advisor.", 403);
  if (!aiConfigured()) return bad("AI chưa được cấu hình. Thêm GEMINI_API_KEY vào .env rồi khởi động lại website.", 503);
  let input: unknown;
  try { input = await req.json(); } catch { return bad("Dữ liệu JSON không hợp lệ.", 400); }
  if (!input || typeof input !== "object") return bad("Thiếu dữ liệu.", 400);
  const body = input as Record<string, unknown>;
  const action: Objective | null = body.action === "explain" || body.action === "roadmap" ? body.action : null;
  const mentorId = typeof body.mentorId === "string" ? body.mentorId : "";
  if (!action || !/^[0-9a-f-]{36}$/i.test(mentorId)) return bad("Action hoặc mentorId không hợp lệ.", 400);
  const mentee = await prisma.menteeProfile.findUnique({ where: { userId: user.id }, select: { currentLevel: true, learningGoal: true, weeklyHours: true } });
  if (!mentee) return bad("Vui lòng hoàn thành hồ sơ Mentee trước.", 400);
  const mentor = await prisma.mentorProfile.findFirst({
    where: { userId: mentorId, approvalStatus: "APPROVED", user: { role: "MENTOR", status: "ACTIVE" } },
    include: { user: { select: { fullName: true } }, topics: { include: { topic: true } }, prices: { where: { isActive: true } } },
  });
  if (!mentor) return bad("Mentor không tồn tại hoặc chưa được duyệt.", 404);
  const now = Date.now();
  if (now - (lastRequest.get(user.id) ?? 0) < 8000) return bad("Vui lòng chờ 8 giây trước khi yêu cầu AI tiếp theo.", 429);
  lastRequest.set(user.id, now);
  if (lastRequest.size > 1000) lastRequest.clear();
  const facts = {
    mentee: { currentLevel: mentee.currentLevel, learningGoal: (mentee.learningGoal || "Luyện giao tiếp tiếng Anh").slice(0, 500), weeklyHours: Math.min(40, Math.max(1, mentee.weeklyHours)) },
    mentor: { name: mentor.user.fullName, bio: (mentor.bio ?? "").slice(0, 400), years: mentor.experienceYears, topics: mentor.topics.map(t => t.topic.name).slice(0, 12), prices: mentor.prices.map(p => ({ minutes: p.duration, vnd: p.amountVnd })) },
  };
  const instructions = action === "explain"
    ? 'Bạn tư vấn gợi ý mentor cho người học tiếng Anh. Trả object JSON với 3 trường: "summary" là chuỗi tiếng Việt (tối đa 260 ký tự); "reasons" là mảng 2-3 câu ngắn có căn cứ; "caveats" là mảng 1-2 lưu ý về dữ liệu chưa có. Không nêu điểm matching giả và không khẳng định mentor dạy được cấp độ nào nếu chưa được công bố.'
    : 'Bạn thiết kế lộ trình giao tiếp tiếng Anh THAM KHẢO trong 4 tuần theo đúng trình độ, mục tiêu, số giờ/tuần, chủ đề mentor. Trả JSON object: "title" chuỗi ngắn; "overview" chuỗi 1-2 câu; "weeks" mảng ĐÚNG 4 object mỗi object có "week" (số 1-4), "goal" (chuỗi), "activities" (mảng 2-3 chuỗi hành động cụ thể), "practiceMinutes" (số nguyên dương tối đa thời gian học mỗi tuần). Không bịa chứng chỉ hay thành tích. Đây là kế hoạch gợi ý cần mentor duyệt, không cam kết kết quả.';
  try {
    const result = await generateStructuredAdvice(instructions, facts);
    if (!result || typeof result !== "object") throw new Error("JSON không hợp lệ.");
    const r = result as Record<string, unknown>;
    if (action === "explain") {
      const reasons = pickStrings(r.reasons, 3, 260);
      if (typeof r.summary !== "string" || !reasons.length) throw new Error("Thiếu dữ liệu giải thích.");
      return NextResponse.json({ action, mentorId, source: "ai", summary: r.summary.slice(0, 320), reasons, caveats: pickStrings(r.caveats, 2, 260) });
    }
    const weeks = Array.isArray(r.weeks) ? r.weeks : [];
    if (typeof r.title !== "string" || weeks.length !== 4) throw new Error("Lộ trình không đủ bốn tuần.");
    const parsed = weeks.map((w, i) => {
      const x = w && typeof w === "object" ? w as Record<string, unknown> : {};
      return { week: i + 1, goal: typeof x.goal === "string" ? x.goal.slice(0, 260) : "", activities: pickStrings(x.activities, 3, 300), practiceMinutes: typeof x.practiceMinutes === "number" && Number.isFinite(x.practiceMinutes) ? Math.max(1, Math.min(mentee.weeklyHours * 60, Math.floor(x.practiceMinutes))) : mentee.weeklyHours * 60 };
    });
    if (parsed.some(w => !w.goal || !w.activities.length)) throw new Error("Các tuần chưa đầy đủ.");
    return NextResponse.json({ action, mentorId, source: "ai", title: r.title.slice(0, 150), overview: typeof r.overview === "string" ? r.overview.slice(0, 400) : "", weeks: parsed, approvalStatus: "DRAFT_NOT_SAVED" });
  } catch (error) {
    console.error("AI mentor advisor failed", error instanceof Error ? error.message : "unknown");
    const message = error instanceof Error ? error.message : "Lỗi không xác định";
    const known = /^GEMINI_HTTP_(400|401|403|404|429|500|502|503|504):/.test(message);
    return bad(known ? message.replace(/^GEMINI_HTTP_\d+: /, "") : "AI không trả về kết quả hợp lệ. Xem Terminal để biết nguyên nhân.", 502);
  }
}
