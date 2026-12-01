"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  async function logout() {
    if (pending) return;
    setPending(true);
    setError(false);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Logout failed");
      router.replace("/login");
      router.refresh();
    } catch {
      setError(true);
      setPending(false);
    }
  }

  return <>
    <button type="button" disabled={pending} onClick={logout} className="flex min-h-10 w-full items-center justify-center rounded-xl border border-[#E5DFF1] bg-white px-4 py-2 text-[15px] font-semibold text-[#74698D] transition-colors hover:border-[#C4B5FD] hover:bg-[#F8F7FF] hover:text-[#6245C6] disabled:cursor-wait disabled:opacity-60">
      {pending ? "Đang đăng xuất…" : "Đăng xuất"}
    </button>
    {error && <p role="alert" className="mt-2 text-sm text-red-700">Không thể đăng xuất. Vui lòng thử lại.</p>}
  </>;
}
