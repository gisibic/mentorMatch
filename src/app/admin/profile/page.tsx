import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { PortalLoading } from "@/components/dashboard/dashboard-ui";
import { AdminProfileEditor } from "@/components/admin-profile-editor";

export default function Page() {
  return <Suspense fallback={<PortalLoading />}><Content /></Suspense>;
}
async function Content() {
  const admin = await requireRole("ADMIN");
  return <div className="mx-auto max-w-[1000px] space-y-6 pb-10 text-[#332845]">
    <header className="overflow-hidden rounded-[28px] border border-[#DED2F4] bg-[linear-gradient(110deg,#F1EAFF_0%,#FCFAFF_65%,#FFFFFF_100%)] px-6 py-8 shadow-[0_12px_36px_#5234980D] sm:px-9">
      <p className="text-xs font-extrabold uppercase tracking-[.17em] text-[#7356D8]">MentorMatch · Administration</p>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#29203B]">Hồ sơ quản trị viên</h1>
      <p className="mt-2 text-sm leading-6 text-[#706580]">Cập nhật thông tin cá nhân, ảnh đại diện và bảo mật tài khoản Admin.</p>
    </header>
    <AdminProfileEditor initialName={admin.fullName} initialEmail={admin.email} />
  </div>;
}
