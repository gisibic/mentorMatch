"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoutButton } from "@/components/logout-button";

type Role = "MENTEE" | "MENTOR" | "ADMIN";
type Item = { title: string; href?: string; icon: string; soon?: boolean };
const navigation: Record<Role, Item[]> = {
  MENTEE: [
    { title: "Tổng quan", href: "/mentee/dashboard", icon: "▦" },
    { title: "Hồ sơ học tập", href: "/mentee/onboarding", icon: "◫" },
    { title: "Khám phá Mentor", href: "/mentee/discover", icon: "⌕" },
    { title: "Gợi ý phù hợp", href: "/mentee/recommendations", icon: "✦" },
    { title: "Kết nối của tôi", href: "/mentee/connections", icon: "⇄" },
    { title: "Lịch đã đặt", href: "/mentee/bookings", icon: "▦" },
    { title: "Đơn hàng của tôi", href: "/mentee/orders", icon: "◈" },
    { title: "AI Advisor", href: "/mentee/ai-advisor", icon: "✧" },
    { title: "Thanh toán VNPAY", icon: "◈", soon: true },
    { title: "Learning Roadmap", icon: "◎", soon: true },
  ],
  MENTOR: [
    { title: "Tổng quan", href: "/mentor/dashboard", icon: "▦" },
    { title: "Hồ sơ Mentor", href: "/mentor/profile", icon: "◫" },
    { title: "Thiết lập giá", href: "/mentor/pricing", icon: "₫" },
    { title: "Lịch rảnh", href: "/mentor/availability", icon: "▤" },
    { title: "Lịch dạy", href: "/mentor/sessions", icon: "▦" },
    { title: "Yêu cầu kết nối", href: "/mentor/requests", icon: "⇄" },
    { title: "Thu nhập", icon: "◈", soon: true },
    { title: "Duyệt Roadmap", icon: "◎", soon: true },
  ],
  ADMIN: [
    { title: "Tổng quan", href: "/admin/dashboard", icon: "▦" },
    { title: "Duyệt Mentor", href: "/admin/mentor-approvals", icon: "✓" },
    { title: "Quản lý người dùng", icon: "♙", soon: true },
    { title: "Quản lý đặt lịch", href: "/admin/bookings", icon: "▤" },
    { title: "Thanh toán & hoàn tiền", icon: "₫", soon: true },
    { title: "Báo cáo thống kê", icon: "▥", soon: true },
  ],
};
const roleTitle: Record<Role, string> = { MENTEE: "Không gian học tập", MENTOR: "Không gian Mentor", ADMIN: "Quản trị hệ thống" };
export function PortalShell({ role, fullName, children }: { role: Role; fullName: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menu = navigation[role];
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);
  const isActive = (href?: string) => Boolean(href && (pathname === href || (href !== "/mentee/dashboard" && href !== "/mentor/dashboard" && href !== "/admin/dashboard" && pathname.startsWith(href + "/"))));
  const active = menu.find((item) => isActive(item.href))?.title ?? roleTitle[role];
  const nav = <>
    <Link href="/" className="flex items-center gap-3 px-5 py-6 focus-visible:outline-2 focus-visible:outline-blue-600" onClick={() => setOpen(false)}>
      <span className="flex size-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-black text-white">M</span>
      <span><span className="block text-lg font-extrabold tracking-tight text-slate-900">MentorMatch</span><span className="block text-[11px] text-slate-500">English Mentoring Platform</span></span>
    </Link>
    <div className="px-5 pb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">Điều hướng</div>
    <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-3" aria-label="Điều hướng chính">
      {menu.map(item => item.href ? <Link key={item.title} href={item.href} onClick={() => setOpen(false)} aria-current={isActive(item.href) ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-600 ${isActive(item.href) ? "bg-blue-50 text-blue-700 ring-1 ring-blue-100 font-semibold" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}><span className="w-6 text-center text-lg" aria-hidden>{item.icon}</span>{item.title}</Link> : <div key={item.title} className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-400" title="Chức năng đang phát triển"><span className="w-6 text-center text-lg" aria-hidden>{item.icon}</span><span className="flex-1">{item.title}</span><span className="rounded bg-slate-100 px-1.5 py-1 text-[10px]">Sắp có</span></div>)}
    </nav>
    <div className="shrink-0 border-t border-slate-200 p-4"><p className="mb-3 truncate text-sm font-semibold text-slate-800">{fullName}</p><p className="mb-3 text-xs text-slate-500">{roleTitle[role]}</p><LogoutButton /></div>
  </>;
  return <div className="min-h-screen bg-[#f5f7fb] text-slate-900">
    {open && <button aria-label="Đóng menu" className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={() => setOpen(false)}/>}
    <aside id="mentormatch-sidebar" aria-label="Menu chính" className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-xl transition-transform duration-200 ease-out motion-reduce:transition-none lg:translate-x-0 lg:shadow-sm ${open ? "translate-x-0" : "-translate-x-full"}`}>{nav}</aside>
    <div className="min-w-0 lg:pl-72">
      <header className="sticky top-0 z-30 flex min-h-[72px] items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-8">
        <div className="flex items-center gap-3"><button aria-label={open ? "Đóng menu" : "Mở menu"} aria-expanded={open} aria-controls="mentormatch-sidebar" className="rounded-xl border border-slate-200 px-3 py-2 text-lg transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 lg:hidden" onClick={() => setOpen(true)}>☰</button><span className="text-sm font-semibold text-slate-800 sm:text-base">{active}</span></div>
        <div className="flex items-center gap-3"><span className="hidden text-xs text-slate-500 sm:inline">Xin chào, {fullName}</span><span className="flex size-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">{fullName.slice(0, 1).toUpperCase()}</span></div>
      </header>
      <div id="main-content" className="mx-auto w-full max-w-[1450px] px-4 py-5 sm:px-7 sm:py-8">{children}</div>
    </div>
  </div>;
}
