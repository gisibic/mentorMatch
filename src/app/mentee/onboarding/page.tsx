import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OnboardingWizard } from "@/components/onboarding-wizard";
import { IntakeProfileView } from "@/components/intake-profile-view";

export const instant = false;
export default function Page({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  return <Suspense fallback={<p className="p-8">Đang tải hồ sơ học tập...</p>}><Content searchParams={searchParams}/></Suspense>;
}
async function Content({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const user = await requireRole("MENTEE");
  const [{ edit }, intake, profile] = await Promise.all([searchParams, prisma.menteeIntake.findUnique({ where: { userId: user.id } }), prisma.menteeProfile.findUnique({ where: { userId: user.id } })]);
  if (!intake || edit === "1") return <main className="mx-auto max-w-[1100px] space-y-5 pb-14"><header className="rounded-[26px] border border-[#E7DFF7] bg-[#F2EDFF] px-6 py-8"><p className="text-[13px] font-bold uppercase tracking-widest text-[#7356D8]">CÁ NHÂN HÓA HÀNH TRÌNH</p><h1 className="mt-2 text-3xl font-bold text-[#342C46]">{intake ? "Chỉnh sửa hồ sơ học tập" : "Hoàn thành hồ sơ học tập"}</h1><p className="mt-2 text-[15px] text-[#776987]">{intake ? "Cập nhật thông tin để nhận gợi ý chính xác hơn." : "Hoàn thành bốn bước để sử dụng MentorMatch."}</p></header><OnboardingWizard role="MENTEE"/></main>;
  return <IntakeProfileView role="MENTEE" intake={intake} currentLevel={profile?.currentLevel} weeklyHours={profile?.weeklyHours}/>;
}
