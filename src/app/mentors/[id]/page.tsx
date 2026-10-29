import { BookingForm } from "@/components/booking-form";
import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { MentorConnectButton } from "@/components/mentor-connect-button";
export default function Page({ params }: { params: Promise<{ id: string }> }) { return <Suspense fallback={<p className="p-8">Đang tải hồ sơ...</p>}><Content params={params} /></Suspense>; }
async function Content({ params }: { params: Promise<{ id: string }> }) {
 const { id } = await params;
 if (!/^[0-9a-f-]{36}$/i.test(id)) return <p className="p-8">ID Mentor không hợp lệ.</p>;
 const p = await prisma.mentorProfile.findUnique({ where: { userId: id }, include: { user: { select: { fullName: true, status: true } }, topics: { include: { topic: true } }, prices: { where: { isActive: true } } } });
 if (!p || p.approvalStatus !== "APPROVED" || p.user.status !== "ACTIVE") return <p className="p-8">Không tìm thấy Mentor công khai.</p>;
 return <main className="min-h-screen bg-slate-50 p-6 text-slate-900"><article className="mx-auto max-w-3xl space-y-5 rounded-2xl bg-white p-8 shadow-sm"><Link className="text-blue-700 underline" href="/mentee/discover">← Danh sách Mentor</Link><h1 className="text-3xl font-bold">{p.user.fullName}</h1><p>{p.bio}</p><p><strong>Kinh nghiệm:</strong> {p.experienceYears} năm</p><p><strong>Chủ đề:</strong> {p.topics.map(t => t.topic.name).join(", ") || "Chưa cập nhật"}</p><h2 className="text-xl font-semibold">Bảng giá</h2>{p.prices.length ? <div>{p.prices.map(v => <p key={v.id}>{v.duration} phút: {v.amountVnd.toLocaleString("vi-VN")}đ</p>)}</div> : <p>Mentor chưa mở bán buổi học.</p>}<MentorConnectButton mentorId={id} /><section className="rounded-xl border p-5">
  <h2 className="mb-4 text-xl font-semibold">
    Đặt lịch học với Mentor
  </h2>

  <BookingForm mentorId={id} />
</section></article></main>;
}
