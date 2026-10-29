import Link from "next/link";
import { Suspense } from "react";
import { currentUser } from "@/lib/auth";

export default function HomePage() {
  return <div className="min-h-screen bg-[#f6f8fc] text-slate-900">
    <div className="mx-auto max-w-6xl px-5">
      <header className="flex min-h-20 items-center justify-between border-b border-slate-200">
        <Link href="/" className="flex items-center gap-3 font-extrabold"><span className="rounded-xl bg-blue-600 px-3 py-2 text-white">M</span><span className="text-xl">MentorMatch</span></Link>
        <Suspense fallback={<Link href="/login" className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white">Đăng nhập</Link>}><AccountLink /></Suspense>
      </header>
      <main>
        <section className="grid items-center gap-9 py-16 lg:grid-cols-2 lg:py-24">
          <div><span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">ENGLISH MENTORING • WEBSITE</span><h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">Tự tin giao tiếp tiếng Anh cùng <span className="text-blue-600">Mentor phù hợp</span></h1><p className="mt-6 max-w-xl text-base leading-8 text-slate-600">Tìm người hướng dẫn, kết nối, đặt lịch 1–1 và chuẩn bị thanh toán qua VNPAY Sandbox trên cùng một nền tảng.</p><div className="mt-8 flex flex-wrap gap-3"><Link href="/register" className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-blue-700">Bắt đầu ngay →</Link><Link href="/login" className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-800 hover:bg-slate-50">Đã có tài khoản</Link></div></div>
          <div className="rounded-[32px] border border-blue-100 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-9"><div className="rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 p-7 text-white"><p className="text-sm font-semibold text-blue-100">Lộ trình của bạn bắt đầu từ đây</p><h2 className="mt-3 text-3xl font-extrabold">Speak better, together.</h2><p className="mt-3 text-sm text-blue-100">Mentoring tiếng Anh cá nhân hóa theo trình độ và mục tiêu.</p></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-4"><p className="font-semibold">01 · Chọn Mentor</p><p className="mt-2 text-sm text-slate-500">Khám phá hồ sơ, chủ đề và bảng giá.</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="font-semibold">02 · Kết nối</p><p className="mt-2 text-sm text-slate-500">Gửi yêu cầu và chờ chấp nhận.</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="font-semibold">03 · Đặt lịch</p><p className="mt-2 text-sm text-slate-500">Chọn các buổi học theo lịch rảnh.</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="font-semibold">04 · Thanh toán</p><p className="mt-2 text-sm text-slate-500">VNPAY Sandbox — sắp tích hợp.</p></div></div></div>
        </section>
        <section className="grid gap-4 border-t border-slate-200 py-10 md:grid-cols-3"><Feature title="Dành cho Mentee" body="Cải thiện kỹ năng giao tiếp cùng Mentor đúng nhu cầu."/><Feature title="Dành cho Mentor" body="Thiết lập giá, lịch rảnh và kết nối với học viên."/><Feature title="Quản trị minh bạch" body="Duyệt hồ sơ và quản lý hoạt động trong một hệ thống."/></section>
      </main>
    </div>
  </div>;
}
async function AccountLink() {
  const user = await currentUser();
  const path = user?.role === "ADMIN" ? "/admin/dashboard" : user?.role === "MENTOR" ? "/mentor/dashboard" : "/mentee/dashboard";
  return user ? <Link href={path} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white">Vào Dashboard →</Link> : <div className="flex items-center gap-3"><Link href="/login" className="text-sm font-semibold text-slate-700">Đăng nhập</Link><Link href="/register" className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white">Đăng ký</Link></div>;
}
function Feature({ title, body }: { title: string; body: string }) { return <div className="rounded-2xl border border-slate-200 bg-white p-6"><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{body}</p></div>; }
