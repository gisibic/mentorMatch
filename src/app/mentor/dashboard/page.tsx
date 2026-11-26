import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Welcome, Stats, DashboardLinks, PortalLoading } from "@/components/dashboard/dashboard-ui";

export default function DashboardPage() {
  return <Suspense fallback={<PortalLoading />}><DashboardContent /></Suspense>;
}
async function DashboardContent() {
  const user = await requireRole("MENTOR");
  const [accepted, pending, sessions] = await Promise.all([
    prisma.connectionRequest.count({ where: { mentorId: user.id, status: "ACCEPTED" } }),
    prisma.connectionRequest.count({ where: { mentorId: user.id, status: "PENDING" } }),
    prisma.booking.count({ where: { mentorId: user.id, status: "CONFIRMED" } }),
  ]);
  return <div className="space-y-6">
    <Welcome label="MENTOR PORTAL" name={user.fullName} description="Quản lý lịch rảnh, buổi học và các yêu cầu kết nối. Chưa cần thiết lập học phí." />
    <Stats items={[
      { label: "Mentee đã kết nối", value: accepted, note: "Xem danh sách kết nối", href: "/mentor/requests", icon: "↔" },
      { label: "Yêu cầu chờ xử lý", value: pending, note: "Mở yêu cầu kết nối", href: "/mentor/requests", icon: "◷" },
      { label: "Buổi học đã xác nhận", value: sessions, note: "Xem lịch dạy", href: "/mentor/sessions", icon: "▤" },
    ]} />
    <DashboardLinks title="Chức năng của Mentor" description="Thiết lập lịch rảnh để Mentee đặt lịch ngay sau khi hồ sơ được Admin duyệt." items={[
      { label: "Hồ sơ chuyên môn", href: "/mentor/profile", description: "Cập nhật thông tin và kỹ năng", icon: "◫" },
      { label: "Lịch rảnh", href: "/mentor/availability", description: "Mở các ngày và khung giờ có thể học", icon: "▤" },
      { label: "Lịch dạy", href: "/mentor/sessions", description: "Các buổi học đã được xác nhận", icon: "◷" },
      { label: "Yêu cầu Mentee", href: "/mentor/requests", description: "Chấp nhận hoặc từ chối kết nối", icon: "⇄" },
    ]} />
  </div>;
}
