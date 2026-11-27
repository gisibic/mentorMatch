import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { MentorApprovalList } from "@/components/mentor-approval-list";
import { PortalLoading } from "@/components/dashboard/dashboard-ui";

export default function Page() { return <Suspense fallback={<PortalLoading />}><Protected /></Suspense>; }
async function Protected() {
  await requireRole("ADMIN");
  return <main className="space-y-6 pb-8 text-[#281F3B]">
    <header className="relative overflow-hidden rounded-[26px] border border-[#DCCFF3] bg-gradient-to-r from-[#EEE8FF] via-[#F9F6FF] to-white px-6 py-7 shadow-[0_14px_34px_rgba(78,53,137,.10)] sm:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-16 size-48 rounded-full border-[30px] border-white/45" />
      <div className="relative"><p className="text-[12px] font-extrabold uppercase tracking-[.15em] text-[#6C4FC1]">ADMIN · XÉT DUYỆT</p><h1 className="mt-2 text-[28px] font-extrabold tracking-tight text-[#251B3A] sm:text-[32px]">Duyệt hồ sơ Mentor</h1><p className="mt-2 max-w-2xl text-[15px] leading-7 text-[#51475F]">Kiểm tra năng lực, mô tả chứng chỉ và tệp minh chứng trước khi phê duyệt hồ sơ Mentor.</p></div>
    </header>
    <MentorApprovalList />
  </main>;
}
