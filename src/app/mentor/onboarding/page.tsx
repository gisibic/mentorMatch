import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OnboardingWizard } from "@/components/onboarding-wizard";
import { IntakeProfileView } from "@/components/intake-profile-view";

export const instant = false;
export default function Page({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  return <Suspense fallback={<p className="p-8">Đang tải hồ sơ Mentor...</p>}><Content searchParams={searchParams}/></Suspense>;
}
async function Content({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const user = await requireRole("MENTOR");
  const [{ edit }, intake, profile, evidence] = await Promise.all([searchParams, prisma.mentorIntake.findUnique({ where: { userId: user.id } }), prisma.mentorProfile.findUnique({ where: { userId: user.id }, select: { approvalStatus: true } }), prisma.mentorEvidence.findUnique({ where: { userId: user.id }, select: { fileName: true } })]);
  if (!intake || edit === "1") return <main className="mx-auto max-w-[1100px] space-y-5 pb-14"><header className="rounded-[26px] border border-[#E7DFF7] bg-[#F2EDFF] px-6 py-8"><p className="text-[13px] font-bold uppercase tracking-widest text-[#7356D8]">HỒ SƠ NĂNG LỰC</p><h1 className="mt-2 text-3xl font-bold text-[#342C46]">{intake ? "Chỉnh sửa hồ sơ Mentor" : "Hoàn thành hồ sơ Mentor"}</h1><p className="mt-2 text-[15px] text-[#776987]">Để gửi xét duyệt, bạn cần trình độ từ B2 và một tệp minh chứng (ảnh hoặc PDF).</p></header><OnboardingWizard role="MENTOR"/></main>;
  return <IntakeProfileView role="MENTOR" intake={intake} approvalStatus={profile?.approvalStatus} evidenceName={evidence?.fileName}/>;
}
