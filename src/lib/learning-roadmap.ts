import "server-only";
import { createHash } from "node:crypto";

export type RoadmapFacts = {
  currentLevel: string;
  targetLevel: string;
  targetSkills: string[];
  focusAreas: string[];
  learningStyles: string[];
  detailGoal: string;
  weeklyHours: number;
};
export type PlannedWeek = { weekNumber: number; title: string; objective: string; activities: string[] };
export type GeneratedRoadmap = { title: string; overview: string; weeks: PlannedWeek[] };

function cleanString(x: unknown, max: number): string {
  return typeof x === "string" ? x.replace(/\s+/g, " ").trim().slice(0, max) : "";
}
export function profileFingerprint(facts: RoadmapFacts, weeks: number): string {
  return createHash("sha256").update(JSON.stringify({ facts, weeks, version: "roadmap-v1" })).digest("hex");
}

/** Check complete, bounded AI JSON without trusting its schema claims. */
export function validateRoadmap(value: unknown, count: number): GeneratedRoadmap | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  const title = cleanString(data.title, 180);
  const overview = cleanString(data.overview, 2000);
  if (!title || !overview || !Array.isArray(data.weeks) || data.weeks.length !== count) return null;
  const weeks: PlannedWeek[] = [];
  for (let i = 0; i < count; i++) {
    const raw = data.weeks[i];
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const week = raw as Record<string, unknown>;
    const name = cleanString(week.title, 160);
    const objective = cleanString(week.objective, 500);
    if (week.weekNumber !== i + 1 || !name || !objective || !Array.isArray(week.activities)) return null;
    const activities = week.activities.map(x => cleanString(x, 300)).filter(Boolean).slice(0, 5);
    if (activities.length < 2) return null;
    weeks.push({ weekNumber: i + 1, title: name, objective, activities });
  }
  return { title, overview, weeks };
}

/** Clearly labelled non-AI fallback; never claim the AI generated it. */
export function buildProfileRoadmap(f: RoadmapFacts, count: number): GeneratedRoadmap {
  const skillText = f.targetSkills.length ? f.targetSkills.join(", ") : "giao tiếp tiếng Anh";
  const focusText = f.focusAreas.length ? f.focusAreas.join(", ") : "tình huống hằng ngày";
  const phases = [
    ["Làm quen và xác định điểm xuất phát", "Xây dựng thói quen học và rà soát kiến thức nền"],
    ["Củng cố kiến thức và từ vựng", "Luyện từ vựng theo những tình huống quen thuộc"],
    ["Luyện phản xạ qua tình huống", "Thực hành hội thoại và phản hồi ngắn"],
    ["Ứng dụng vào mục tiêu cá nhân", "Vận dụng kỹ năng vào chủ đề ưu tiên"],
    ["Tăng độ chính xác và tự tin", "Nhận diện lỗi phổ biến, luyện nói rõ ràng"],
    ["Tổng kết và đánh giá tiến bộ", "Thực hành tình huống tổng hợp và tự đánh giá"],
  ];
  return {
    title: `Lộ trình ${count} tuần: ${f.currentLevel} → ${f.targetLevel}`,
    overview: `Lộ trình tham khảo dựa trên hồ sơ học tập, tập trung ${skillText}. Dự kiến ${f.weeklyHours} giờ/tuần. Đây là gợi ý dựa trên dữ liệu hồ sơ, không phải kết quả do AI tạo.`,
    weeks: Array.from({ length: count }, (_, i) => {
      const index = Math.min(phases.length - 1, Math.floor(i * phases.length / count));
      const [title, objective] = phases[index];
      return {
        weekNumber: i + 1,
        title: `${title} · Tuần ${i + 1}`,
        objective: `${objective}; ưu tiên ${skillText}.`,
        activities: [
          `Ôn tập 20–30 phút theo chủ đề ${focusText}.`,
          `Thực hành ${skillText} theo tình huống thực tế.`,
          `Ghi lại lỗi thường gặp và trao đổi với Mentor trong buổi học.`,
        ],
      };
    }),
  };
}

export const ROADMAP_INSTRUCTIONS = `Bạn là chuyên gia thiết kế lộ trình học tiếng Anh cho nền tảng MentorMatch.
Tạo lộ trình CÁ NHÂN HÓA từ hồ sơ Mentee. Viết HOÀN TOÀN bằng tiếng Việt có dấu (ngoại trừ thuật ngữ CEFR và tên kỹ năng tiếng Anh). Dùng lời khuyên thực tế, phù hợp trình độ, mục tiêu, thời lượng; tránh lời hứa đạt chứng chỉ hoặc tăng trình độ chắc chắn trong thời gian ngắn.
Dữ liệu đầu vào có các trường: currentLevel, targetLevel, targetSkills, focusAreas, learningStyles, detailGoal, weeklyHours, durationWeeks.
Trả về DUY NHẤT một JSON object:
{"title":"tiêu đề tiếng Việt","overview":"mô tả ngắn bằng tiếng Việt","weeks":[{"weekNumber":1,"title":"tiêu đề tuần","objective":"mục tiêu cụ thể","activities":["hoạt động 1", "hoạt động 2", "hoạt động 3"]}]}
Số phần tử weeks PHẢI bằng durationWeeks. weekNumber bắt đầu từ 1, liên tiếp. Mỗi tuần có 2–4 hoạt động có thể thực hiện, không yêu cầu công cụ trả phí. Mọi nội dung dựa trên dữ liệu học tập; không suy diễn chứng chỉ hay kết quả chắc chắn. Không thêm văn bản ngoài JSON.`;
