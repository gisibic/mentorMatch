import { z } from "zod";
import { AREAS, ELIGIBLE_ENGLISH_LEVELS, LEVELS, SKILLS, STYLES } from "@/lib/onboarding-options";
const values = <T extends ReadonlyArray<{value: string}>>(options: T) => options.map(x => x.value);
const checked = (allowed: string[], min = 1) => z.array(z.string()).min(min).max(allowed.length)
  .refine(a => new Set(a).size === a.length && a.every(x => allowed.includes(x)), "Danh sách lựa chọn không hợp lệ");
export const mentorIntakeSchema = z.object({
  englishLevel: z.enum(LEVELS).refine(v => (ELIGIBLE_ENGLISH_LEVELS as readonly string[]).includes(v), "Mentor cần trình độ tiếng Anh từ B2 trở lên"),
  educationLevel: z.string().trim().max(20).nullable().optional(),
  institution: z.string().trim().max(160).nullable().optional(),
  major: z.string().trim().max(160).nullable().optional(),
  degreeNote: z.string().trim().max(500).optional().default(""),
  englishEvidence: z.string({ error: "Vui lòng mô tả chứng chỉ hoặc kinh nghiệm." }).trim().min(1, "Vui lòng nhập mô tả chứng chỉ hoặc kinh nghiệm.").max(500, "Mô tả tối đa 500 ký tự."),
  skills: checked(values(SKILLS)), focusAreas: checked(values(AREAS)),
  teachingLevels: checked([...LEVELS]), teachingStyles: checked(values(STYLES)),
  introduction: z.string().trim().min(30).max(1500),
});
export const menteeIntakeSchema = z.object({
  currentLevel: z.enum(LEVELS), targetLevel: z.enum(LEVELS),
  targetSkills: checked(values(SKILLS)), focusAreas: checked(values(AREAS)), learningStyles: checked(values(STYLES)),
  weeklyHours: z.number().int().min(1).max(40), maxBudgetVnd: z.number().int().min(0).max(10000000).nullable(),
  detailGoal: z.string().trim().min(10).max(1000),
}).refine(v => LEVELS.indexOf(v.targetLevel) >= LEVELS.indexOf(v.currentLevel), {path: ["targetLevel"], message: "Trình độ mong muốn không thấp hơn trình độ hiện tại"});

