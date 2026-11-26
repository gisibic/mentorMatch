import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Welcome, Stats, DashboardLinks, PortalLoading } from "@/components/dashboard/dashboard-ui";

export default function DashboardPage() {
  return <Suspense fallback={<PortalLoading />}><DashboardContent /></Suspense>;
}

async function DashboardContent() {
  const user = await requireRole("ADMIN");
  const [menteeCount, mentorCount, pendingSubmittedCount, pendingAllCount] = await Promise.all([
    prisma.user.count({ where: { role: "MENTEE" } }),
    prisma.user.count({ where: { role: "MENTOR" } }),
    prisma.mentorProfile.count({ where: { approvalStatus: "PENDING", user: { mentorIntake: { isNot: null } } } }),
    prisma.mentorProfile.count({ where: { approvalStatus: "PENDING" } }),
  ]);
  const awaitingOnboarding = Math.max(0, pendingAllCount - pendingSubmittedCount);

  return <div className="space-y-6">
    <Welcome label="ADMIN PORTAL" name={user.fullName} description="Quản lý tài khoản Mentee, Mentor và hoạt động học tập trên MentorMatch." />
    <Stats items={[
      { label: "Tổng Mentee", value: menteeCount, note: "Nhấn để xem tất cả Mentee", href: "/admin/mentees", icon: "◈" },
      { label: "Tổng Mentor", value: mentorCount, note: "Nhấn để xem tất cả Mentor", href: "/admin/mentors", icon: "♙" },
      { label: "Chờ duyệt", value: pendingSubmittedCount, note: "Xem hồ sơ Mentor đã nộp", href: "/admin/mentor-approvals", icon: "✓" },
    ]} />
    <div className="rounded-2xl border border-slate-200 bg-white p-5 text-[15px] text-slate-700">
      <strong>{awaitingOnboarding}</strong> Mentor chưa hoàn thành onboarding. Xem danh sách đầy đủ tại <a className="font-semibold text-blue-700 underline" href="/admin/mentors">Tổng Mentor</a>.
    </div>
    <DashboardLinks title="Quản trị" description="Nhấn vào chức năng để xem dữ liệu chi tiết." items={[
      { label: "Danh sách Mentee", href: "/admin/mentees", description: "Xem hồ sơ và nhu cầu học của toàn bộ Mentee", icon: "◈" },
      { label: "Danh sách Mentor", href: "/admin/mentors", description: "Xem tất cả Mentor và trạng thái onboarding/xét duyệt", icon: "♙" },
      { label: "Duyệt hồ sơ Mentor", href: "/admin/mentor-approvals", description: "Xét duyệt Mentor đã nộp hồ sơ", icon: "✓" },
      { label: "Quản lý Booking", href: "/admin/bookings", description: "Theo dõi lịch học và đơn đặt lịch", icon: "▦" },
    ]} />
  </div>;
}
