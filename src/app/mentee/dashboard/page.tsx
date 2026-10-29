import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Welcome, Stats, DashboardLinks, ComingSoon, PortalLoading } from "@/components/dashboard/dashboard-ui";

export default function DashboardPage() {
  return <Suspense fallback={<PortalLoading />}><DashboardContent /></Suspense>;
}

async function DashboardContent() {
  const user = await requireRole("MENTEE");
  const [accepted, pending, other] = await Promise.all([
    prisma.connectionRequest.count({ where: { menteeId: user.id, status: "ACCEPTED" } }),
    prisma.connectionRequest.count({ where: { menteeId: user.id, status: "PENDING" } }),
    prisma.mentorProfile.count({ where: { approvalStatus: "APPROVED" } })
  ]);
  return <div className="space-y-6">
    <Welcome label="MENTEE PORTAL" name={user.fullName} description="Tìm Mentor, theo dõi kết nối và quản lý lịch học tiếng Anh." />
    <Stats items={[
      { label: 'Mentor đã kết nối', value: accepted, note: 'Xem các Mentor đã kết nối', href: '/mentee/connections', icon: '↔' },
{ label: 'Yêu cầu chờ phản hồi', value: pending, note: 'Theo dõi yêu cầu đang chờ', href: '/mentee/connections', icon: '◷' },
{ label: 'Mentor được duyệt', value: other, note: 'Khám phá các Mentor sẵn sàng', href: '/mentee/discover', icon: '✦' }
    ]} />
    <DashboardLinks title="Các chức năng của bạn" description="Nhấn vào một mục để đến đúng màn hình đã triển khai." items={[
      { label: 'Hồ sơ học tập', href: '/mentee/onboarding', description: 'Khai báo trình độ và mục tiêu', icon: '◫' },
{ label: 'Tìm Mentor', href: '/mentee/discover', description: 'Khám phá chuyên môn và bảng giá', icon: '⌕' },
{ label: 'Gợi ý phù hợp', href: '/mentee/recommendations', description: 'Mentor Matching Top 5', icon: '✦' },
{ label: 'Kết nối của tôi', href: '/mentee/connections', description: 'Xem yêu cầu kết nối', icon: '⇄' },
{ label: 'Lịch đã đặt', href: '/mentee/bookings', description: 'Kiểm tra các đơn đang chờ', icon: '▦' }
    ]}/>
    <ComingSoon title="Sắp triển khai" description="Thanh toán VNPAY và Learning Roadmap sẽ được phát triển ở các phase tiếp theo." />
  </div>;
}
