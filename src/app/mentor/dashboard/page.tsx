import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Welcome, Stats, DashboardLinks, ComingSoon, PortalLoading } from "@/components/dashboard/dashboard-ui";

export default function DashboardPage() {
  return <Suspense fallback={<PortalLoading />}><DashboardContent /></Suspense>;
}

async function DashboardContent() {
  const user = await requireRole("MENTOR");
  const [accepted, pending, other] = await Promise.all([
    prisma.connectionRequest.count({ where: { mentorId: user.id, status: "ACCEPTED" } }),
    prisma.connectionRequest.count({ where: { mentorId: user.id, status: "PENDING" } }),
    prisma.mentorPricing.count({ where: { mentor: { userId: user.id }, isActive: true } })
  ]);
  return <div className="space-y-6">
    <Welcome label="MENTOR PORTAL" name={user.fullName} description="Quản lý hồ sơ, bảng giá, lịch rảnh và các yêu cầu mentoring." />
    <Stats items={[
      { label: 'Mentee đã kết nối', value: accepted, note: 'Xem danh sách kết nối', href: '/mentor/requests', icon: '↔' },
{ label: 'Yêu cầu chờ xử lý', value: pending, note: 'Mở yêu cầu kết nối', href: '/mentor/requests', icon: '◷' },
{ label: 'Mức giá đang bật', value: other, note: 'Đi đến bảng giá của bạn', href: '/mentor/pricing', icon: '₫' }
    ]} />
    <DashboardLinks title="Các chức năng của bạn" description="Nhấn vào một mục để đến đúng màn hình đã triển khai." items={[
      { label: 'Hồ sơ chuyên môn', href: '/mentor/profile', description: 'Thông tin và các chủ đề hướng dẫn', icon: '◫' },
{ label: 'Bảng giá', href: '/mentor/pricing', description: 'Thiết lập giá 30/60 phút', icon: '₫' },
{ label: 'Lịch rảnh', href: '/mentor/availability', description: 'Cập nhật khung giờ có thể học', icon: '▤' },
{ label: 'Yêu cầu Mentee', href: '/mentor/requests', description: 'Chấp nhận hoặc từ chối kết nối', icon: '⇄' }
    ]}/>
    <ComingSoon title="Sắp triển khai" description="Doanh thu và lịch sử các buổi học được bổ sung sau khi tích hợp VNPAY." />
  </div>;
}
