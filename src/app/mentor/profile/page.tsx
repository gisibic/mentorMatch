import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { IntakeProfileView } from "@/components/intake-profile-view";
import { MentorProfileForm } from "@/components/mentor-profile-form";

export const instant = false;
export default function Page() {
  return <Suspense fallback={<p className="p-8">Đang tải hồ sơ Mentor...</p>}><Content/></Suspense>;
}
async function Content() {
  const user = await requireRole("MENTOR");
  const [intake, profile, evidence] = await Promise.all([
    prisma.mentorIntake.findUnique({ where: { userId: user.id } }),
    prisma.mentorProfile.findUnique({ where: { userId: user.id }, select: { approvalStatus: true } }),
    prisma.mentorEvidence.findUnique({ where: { userId: user.id }, select: { fileName: true } }),
  ]);
  if (!intake) redirect("/mentor/onboarding");
  return <div className="space-y-5">
    <IntakeProfileView role="MENTOR" intake={intake} approvalStatus={profile?.approvalStatus} evidenceName={evidence?.fileName}/>
    <details className="rounded-2xl border border-[#E8E1F5] bg-white p-5 text-[#342C46]">
      <summary className="cursor-pointer font-semibold text-[#7356D8]">Thông tin bổ sung: giới thiệu công khai, kinh nghiệm và chủ đề</summary>
      <p className="my-4 text-[15px] text-[#76688E]">Các trường hồ sơ đời trước vẫn được giữ để tương thích với tính năng hiện có. Khi chỉnh sửa, hồ sơ cần Admin duyệt lại.</p>
      <MentorProfileForm />
    </details>
  </div>;
}
