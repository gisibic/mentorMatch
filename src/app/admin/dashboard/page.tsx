import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Welcome, Stats, DashboardLinks, ComingSoon, PortalLoading } from "@/components/dashboard/dashboard-ui";

export default function DashboardPage() {
  return <Suspense fallback={<PortalLoading />}><DashboardContent /></Suspense>;
}

async function DashboardContent() {
  const user = await requireRole("ADMIN");
  const [accepted, pending, other] = await Promise.all([
    prisma.user.count({ where: { role: "MENTEE" } }),
    prisma.user.count({ where: { role: "MENTOR" } }),
    prisma.mentorProfile.count({ where: { approvalStatus: "PENDING" } })
  ]);
  return <div className="space-y-6">
    <Welcome label="ADMIN PORTAL" name={user.fullName} description="Tổng quan nền tảng và các tác vụ quản trị Mentor." />
    <Stats items={[
      { label: 'Số Mentee', value: accepted, note: 'Xem thống kê lịch học', href: '/admin/bookings', icon: '◈' },
{ label: 'Số Mentor', value: pending, note: 'Đến duyệt hồ sơ Mentor', href: '/admin/mentor-approvals', icon: '♙' },
{ label: 'Chờ phê duyệt', value: other, note: 'Xét duyệt Mentor ngay', href: '/admin/mentor-approvals', icon: '✓' }
    ]} />
    <DashboardLinks title="Các chức năng của bạn" description="Nhấn vào một mục để đến đúng màn hình đã triển khai." items={[
      { label: 'Duyệt Mentor', href: '/admin/mentor-approvals', description: 'Xem, phê duyệt hoặc từ chối Mentor', icon: '✓' }
    ]}/>
    <ComingSoon title="Sắp triển khai" description="Các mục quản lý đơn hàng, thanh toán và báo cáo chưa được triển khai; không hiển thị doanh thu giả." />
  </div>;
}
