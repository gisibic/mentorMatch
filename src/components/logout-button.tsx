"use client";
import { useRouter } from "next/navigation";
export function LogoutButton() {
  const router = useRouter();
  return <button type="button" className="flex min-h-10 w-full items-center justify-center rounded-xl border border-[#E5DFF1] bg-white px-4 py-2 text-[15px] font-semibold text-[#74698D] transition-colors hover:border-[#C4B5FD] hover:bg-[#F8F7FF] hover:text-[#6245C6]" onClick={async () => {
    try { const response = await fetch("/api/auth/logout", { method: "POST" }); if (!response.ok) return; router.replace("/login"); router.refresh(); } catch { /* Keep current session view if logout request fails. */ }
  }}>Đăng xuất</button>;
}
