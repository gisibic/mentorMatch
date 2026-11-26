"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("MentorMatch route error", error); }, [error]);
  return <section role="alert" className="mx-auto max-w-xl rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-sm sm:p-12">
    <div aria-hidden className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-2xl">!</div>
    <h1 className="text-2xl font-bold text-slate-900">Không thể tải nội dung</h1>
    <p className="mt-3 text-[15px] leading-6 text-slate-600">Đã xảy ra lỗi khi tải trang này. Anh/chị có thể thử tải lại mà không cần đăng nhập lại.</p>
    <div className="mt-7 flex flex-wrap justify-center gap-3">
      <button type="button" onClick={reset} className="min-h-11 rounded-xl bg-blue-600 px-5 py-3 text-[15px] font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">Thử lại</button>
      <Link href="/mentee/dashboard" className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 px-5 py-3 text-[15px] font-semibold text-slate-700 hover:bg-slate-50">Về Dashboard</Link>
    </div>
  </section>;
}
