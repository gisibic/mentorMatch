import Link from "next/link";
import { AREAS, SKILLS, STYLES } from "@/lib/onboarding-options";

type Intake = Record<string, unknown>;
const skillLabels: Record<string, string> = Object.fromEntries(SKILLS.map(s => [s.value, s.label]));
const areaLabels: Record<string, string> = Object.fromEntries(AREAS.map(s => [s.value, s.label]));
const styleLabels: Record<string, string> = Object.fromEntries(STYLES.map(s => [s.value, s.label]));
const text = (v: unknown) => typeof v === "string" && v.trim() ? v : "Chưa cập nhật";
function Tags({ value, labels }: { value: unknown; labels?: Record<string, string> }) {
  const arr = Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  return arr.length ? <div className="flex flex-wrap gap-2">{arr.map(v => <span key={v} className="rounded-full border border-[#E1D8F7] bg-[#F4EFFF] px-3 py-1.5 text-[15px] font-medium text-[#6850B6]">{labels?.[v] ?? v}</span>)}</div> : <p className="text-[15px] text-[#756983]">Chưa cập nhật</p>;
}
function Detail({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="rounded-2xl border border-[#DED6ED] bg-white p-6 shadow-[0_4px_18px_rgba(64,42,98,0.045)]"><p className="mb-3 text-[13px] font-bold uppercase tracking-wider text-[#7A659C]">{title}</p><div className="text-[16px] leading-7 text-[#433650]">{children}</div></div>;
}
export function IntakeProfileView({ role, intake, currentLevel, weeklyHours, approvalStatus, evidenceName }: { role: "MENTEE" | "MENTOR"; intake: Intake; currentLevel?: string; weeklyHours?: number; approvalStatus?: string; evidenceName?: string | null }) {
  const mentor = role === "MENTOR";
  const labels: Record<string, string> = { PENDING: "Đang chờ Admin duyệt", APPROVED: "Đã được Admin duyệt", REJECTED: "Hồ sơ chưa được duyệt" };
  return <div className="space-y-6 pb-12 text-[#342C46]">
    <header className="rounded-[26px] border border-[#E6DCF7] bg-gradient-to-r from-[#EEE9FF] via-[#F8F6FF] to-white px-6 py-8 sm:px-9">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><p className="text-[13px] font-bold uppercase tracking-widest text-[#7356D8]">MENTORMATCH · HỒ SƠ CỦA TÔI</p><h1 className="mt-3 text-3xl font-extrabold">{mentor ? "Hồ sơ Mentor" : "Hồ sơ học tập của tôi"}</h1><p className="mt-2 text-[15px] leading-7 text-[#766789]">Hồ sơ đã hoàn thành và được lưu. Bạn có thể xem lại hoặc cập nhật bất cứ lúc nào.</p></div><Link href={mentor ? "/mentor/onboarding?edit=1" : "/mentee/onboarding?edit=1"} className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#7356D8] px-5 py-3 text-[15px] font-bold text-white shadow-sm hover:bg-[#6245C6]">Chỉnh sửa hồ sơ</Link></div>
    </header>
    {mentor && (!String(intake.englishEvidence ?? "").trim() || !evidenceName) && <div role="status" className="rounded-2xl border border-amber-300 bg-[#FFF9EC] px-5 py-4 text-[15px] text-[#6A4722] shadow-[0_6px_16px_rgba(130,90,30,.06)]"><p className="font-extrabold text-[#5B3618]">Hồ sơ cần bổ sung minh chứng</p><p className="mt-1">Bạn vẫn có thể xem hồ sơ hiện tại. Để gửi cập nhật hoặc xét duyệt mới, hãy bổ sung mô tả chứng chỉ/kinh nghiệm và tệp ảnh hoặc PDF.</p><Link href="/mentor/onboarding?edit=1" className="mt-2 inline-block font-bold text-[#6341B5] underline underline-offset-4">Bổ sung hồ sơ →</Link></div>}
    <div className="flex flex-wrap gap-2"><span className="rounded-full bg-emerald-50 px-4 py-2 text-[15px] font-semibold text-emerald-700">{mentor && (!String(intake.englishEvidence ?? "").trim() || !evidenceName) ? "Cần bổ sung thông tin" : "✓ Đã hoàn thành hồ sơ"}</span>{mentor && <span className="rounded-full bg-[#F0EAFF] px-4 py-2 text-[15px] font-semibold text-[#7255BB]">{labels[approvalStatus ?? ""] ?? "Đang xử lý"}</span>}</div>
    <div className="grid gap-4 md:grid-cols-2">
      {mentor ? <><Detail title="Năng lực tiếng Anh"><p className="text-2xl font-extrabold text-[#7356D8]">{text(intake.englishLevel)}</p></Detail><Detail title="Minh chứng năng lực"><p>{evidenceName ? `Đã nộp: ${evidenceName}` : "Chưa có tệp minh chứng. Vui lòng bổ sung."}</p>{evidenceName && <a className="font-semibold text-[#7356D8] underline" href="/api/mentor/evidence/file" target="_blank" rel="noopener noreferrer">Xem tài liệu</a>}{typeof intake.englishEvidence === "string" && intake.englishEvidence.trim().length > 0 && <p className="mt-2">Mô tả: {intake.englishEvidence}</p>}</Detail><Detail title="Kỹ năng giảng dạy"><Tags value={intake.skills} labels={skillLabels}/></Detail><Detail title="Chủ đề thế mạnh"><Tags value={intake.focusAreas} labels={areaLabels}/></Detail><Detail title="Trình độ có thể dạy"><Tags value={intake.teachingLevels}/></Detail><Detail title="Phong cách giảng dạy"><Tags value={intake.teachingStyles} labels={styleLabels}/></Detail><div className="md:col-span-2"><Detail title="Giới thiệu và kinh nghiệm"><p className="whitespace-pre-wrap">{text(intake.introduction)}</p></Detail></div></>
      : <><Detail title="Trình độ hiện tại"><p className="text-2xl font-extrabold text-[#7356D8]">{text(currentLevel)}</p></Detail><Detail title="Mục tiêu trình độ"><p className="text-2xl font-extrabold text-[#7356D8]">{text(intake.targetLevel)}</p></Detail><Detail title="Kỹ năng muốn cải thiện"><Tags value={intake.targetSkills} labels={skillLabels}/></Detail><Detail title="Chủ đề học tập"><Tags value={intake.focusAreas} labels={areaLabels}/></Detail><Detail title="Phong cách học"><Tags value={intake.learningStyles} labels={styleLabels}/></Detail><Detail title="Thời lượng dự kiến"><p className="font-semibold">{weeklyHours ?? 3} giờ / tuần</p></Detail><div className="md:col-span-2"><Detail title="Mục tiêu học tập chi tiết"><p className="whitespace-pre-wrap">{text(intake.detailGoal)}</p></Detail></div></>}
    </div>
    <p className="text-[15px] text-[#776888]">{mentor ? "Khi cập nhật hồ sơ chuyên môn, Admin cần xét duyệt lại trước khi công khai thay đổi." : "Thông tin này được sử dụng để tính điểm Matching và gợi ý Mentor phù hợp."}</p>
  </div>;
}
