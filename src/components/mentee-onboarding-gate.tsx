"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** All Mentee pages pass through this gate. Onboarding itself remains accessible. */
export function MenteeOnboardingGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [state, setState] = useState<"checking" | "ready" | "error">("checking");
  useEffect(() => {
    if (pathname === "/mentee/onboarding") { setState("ready"); return; }
    const controller = new AbortController();
    setState("checking");
    fetch("/api/onboarding/mentee", { cache: "no-store", signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error("Không kiểm tra được hồ sơ học tập.");
        const data: { intake?: { id: string } | null } = await response.json();
        if (!data.intake) { router.replace("/mentee/onboarding"); return; }
        setState("ready");
      })
      .catch(() => { if (!controller.signal.aborted) setState("error"); });
    return () => controller.abort();
  }, [pathname, router]);
  if (state === "checking") return <div className="mm-card mx-auto max-w-xl p-8 text-center text-[#746A86]">Đang kiểm tra hồ sơ học tập của bạn...</div>;
  if (state === "error") return <div role="alert" className="mm-card mx-auto max-w-xl space-y-3 p-7"><h2 className="font-bold text-[#342C46]">Không thể xác minh hồ sơ</h2><p className="text-[15px] text-[#746A86]">Vui lòng kiểm tra kết nối và tải lại trang.</p><button className="mm-btn-primary" onClick={() => window.location.reload()}>Thử lại</button></div>;
  return <>{children}</>;
}
