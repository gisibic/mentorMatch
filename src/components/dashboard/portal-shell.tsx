"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoutButton } from "@/components/logout-button";

type Role = "MENTEE" | "MENTOR" | "ADMIN";
type IconName = "home" | "user" | "search" | "sparkles" | "users" | "calendar" | "clock" | "check" | "book" | "settings";
type Item = { title: string; href: string; icon: IconName };
const navigation: Record<Role, Item[]> = {
  MENTEE: [
    { title: "Tổng quan", href: "/mentee/dashboard", icon: "home" },
    { title: "Khám phá Mentor", href: "/mentee/discover", icon: "search" },
    { title: "Gợi ý phù hợp", href: "/mentee/recommendations", icon: "sparkles" },
    { title: "Kết nối của tôi", href: "/mentee/connections", icon: "users" },
    { title: "Lịch học của tôi", href: "/mentee/bookings", icon: "calendar" },
    { title: "Hồ sơ học tập", href: "/mentee/onboarding", icon: "user" },
  ],
  MENTOR: [
    { title: "Tổng quan", href: "/mentor/dashboard", icon: "home" },
    { title: "Xếp lịch rảnh", href: "/mentor/availability", icon: "calendar" },
    { title: "Lịch dạy", href: "/mentor/sessions", icon: "clock" },
    { title: "Yêu cầu kết nối", href: "/mentor/requests", icon: "users" },
    { title: "Hồ sơ Mentor", href: "/mentor/profile", icon: "user" },
  ],
  ADMIN: [
    { title: "Tổng quan", href: "/admin/dashboard", icon: "home" },
    { title: "Tất cả Mentee", href: "/admin/mentees", icon: "users" },
    { title: "Tất cả Mentor", href: "/admin/mentors", icon: "user" },
    { title: "Duyệt Mentor", href: "/admin/mentor-approvals", icon: "check" },
    { title: "Quản lý lịch học", href: "/admin/bookings", icon: "calendar" },
  ],
};
const roleTitle: Record<Role, string> = { MENTEE: "Không gian học tập", MENTOR: "Không gian Mentor", ADMIN: "Quản trị hệ thống" };
const roleBadge: Record<Role, string> = { MENTEE: "Mentee", MENTOR: "Mentor", ADMIN: "Admin" };

function NavIcon({ name, className = "" }: { name: IconName; className?: string }) {
  const common = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className, "aria-hidden": true as const };
  switch (name) {
    case "home": return <svg {...common}><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-8h6v8"/></svg>;
    case "user": return <svg {...common}><circle cx="12" cy="8" r="4"/><path d="M4.5 21c0-4.1 3.4-7 7.5-7s7.5 2.9 7.5 7"/></svg>;
    case "search": return <svg {...common}><circle cx="10.8" cy="10.8" r="7"/><path d="m16 16 5 5"/></svg>;
    case "sparkles": return <svg {...common}><path d="m12 2 1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9zM19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8z"/></svg>;
    case "users": return <svg {...common}><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5v1"/></svg>;
    case "calendar": return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 15h3M14 15h2"/></svg>;
    case "clock": return <svg {...common}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>;
    case "check": return <svg {...common}><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>;
    case "book": return <svg {...common}><path d="M3 5a2 2 0 0 1 2-2h15v17H5a2 2 0 0 0-2 2zM3 5v15a2 2 0 0 1 2-2h15"/></svg>;
    case "settings": return <svg {...common}><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/></svg>;
  }
}

export function PortalShell({ role, fullName, userId, children }: { role: Role; fullName: string; userId?: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menu = navigation[role];
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const onEscape = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, []);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const active = menu.find(item => isActive(item.href))?.title ?? roleTitle[role];
  const initials = fullName.trim().split(/\s+/).slice(-2).map(name => name.slice(0, 1)).join("").toLocaleUpperCase("vi-VN") || "M";
  const sidebar = <>
    <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-3 px-5 pb-7 pt-7 focus-visible:rounded-xl">
      <span className="flex size-11 items-center justify-center rounded-2xl bg-[#7356D8] text-xl font-extrabold text-white shadow-[0_5px_16px_#7356D833]">M</span>
      <span className="min-w-0"><span className="block text-lg font-extrabold tracking-tight text-[#273047]">MentorMatch</span><span className="block text-[12px] text-[#73698E]">English Mentoring Platform</span></span>
    </Link>
    <div className="mx-4 mb-6 rounded-2xl border border-[#E9E5F3] bg-[#F8F7FF] px-4 py-3"><span className="text-[12px] font-bold uppercase tracking-wider text-[#7265A6]">Không gian của bạn</span><p className="mt-1 text-[15px] font-bold text-[#57439E]">{roleTitle[role]}</p></div>
    <p className="px-6 pb-3 text-[12px] font-extrabold uppercase tracking-[.12em] text-[#75698F]">MENU CHÍNH</p>
    <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-6" aria-label="Điều hướng chính">
      {menu.map(item => <Link key={item.href} href={item.href} onClick={() => setOpen(false)} aria-current={isActive(item.href) ? "page" : undefined} className={`group flex min-h-12 items-center gap-3 rounded-xl border-l-[3px] px-3 py-2.5 text-[15px] font-semibold transition-colors ${isActive(item.href) ? "border-[#7356D8] bg-[#F0ECFF] text-[#6245C6]" : "border-transparent text-[#656F84] hover:bg-[#F8F7FF] hover:text-[#7356D8]"}`}><NavIcon name={item.icon} className="shrink-0"/><span>{item.title}</span>{isActive(item.href) && <span className="ml-auto size-1.5 rounded-full bg-[#7356D8]"/>}</Link>)}
    </nav>
    <div className="border-t border-[#EEEAF5] p-4"><div className="mb-3 flex items-center gap-3"><span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-[#EDE9FE] text-[15px] font-extrabold text-[#7356D8]">{initials}{userId && <img src={`/api/avatars/${userId}`} alt="" className="absolute inset-0 size-full rounded-full object-cover" onError={e => { e.currentTarget.style.display = "none"; }} />}</span><span className="min-w-0"><span className="block truncate text-[15px] font-bold text-[#273047]">{fullName}</span><span className="block text-[13px] text-[#736A86]">{roleBadge[role]}</span></span></div><LogoutButton /></div>
  </>;
  return <div className="min-h-screen bg-[#F8F7FF] text-[#273047]">
    {open && <button className="fixed inset-0 z-40 bg-[#273047]/35 lg:hidden" aria-label="Đóng menu" onClick={() => setOpen(false)}/>}
    <aside id="mentormatch-sidebar" aria-label="Menu chính" className={`fixed inset-y-0 left-0 z-50 flex w-[264px] max-w-[85vw] flex-col border-r border-[#E9E5F3] bg-white shadow-[8px_0_32px_#41357308] transition-transform duration-200 motion-reduce:transition-none lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>{sidebar}</aside>
    <div className="min-w-0 lg:pl-[264px]">
      <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between gap-4 border-b border-[#EEEAF5] bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
        <div className="flex min-w-0 items-center gap-3"><button type="button" aria-label={open ? "Đóng menu" : "Mở menu"} aria-expanded={open} aria-controls="mentormatch-sidebar" className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#E9E5F3] text-[#7356D8] lg:hidden" onClick={() => setOpen(x => !x)}>☰</button><div className="min-w-0"><p className="text-[12px] font-medium text-[#756A8A]">{roleTitle[role]}</p><h1 className="truncate text-base font-bold text-[#273047] sm:text-lg">{active}</h1></div></div>
        <div className="flex shrink-0 items-center gap-3"><div className="hidden text-right sm:block"><p className="text-[15px] font-semibold text-[#273047]">{fullName}</p><p className="text-[13px] text-[#756A8A]">{roleBadge[role]}</p></div><span className="relative flex size-10 items-center justify-center rounded-full border-2 border-[#EDE9FE] bg-[#F3F0FF] text-[15px] font-extrabold text-[#7356D8]">{initials}{userId && <img src={`/api/avatars/${userId}`} alt="" className="absolute inset-0 size-full rounded-full object-cover" onError={e => { e.currentTarget.style.display = "none"; }} />}</span></div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-[1450px] px-4 pb-12 pt-6 sm:px-7 sm:pt-8 lg:px-9">{children}</main>
    </div>
  </div>;
}
