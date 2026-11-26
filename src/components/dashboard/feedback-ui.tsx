"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export function EmptyState({ title, description, href, action }: { title: string; description: string; href?: string; action?: string }) {
  return <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center" role="status">
    <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-xl text-blue-700" aria-hidden>✦</div>
    <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
    <p className="mx-auto mt-2 max-w-md text-[15px] leading-6 text-slate-500">{description}</p>
    {href && action && <Link href={href} className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600">{action}</Link>}
  </section>;
}

export function InlineNotice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "success" | "error" }) {
  const styles = { info: "border-blue-200 bg-blue-50 text-blue-800", success: "border-emerald-200 bg-emerald-50 text-emerald-800", error: "border-rose-200 bg-rose-50 text-rose-800" };
  return <div role={tone === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-[15px] leading-6 ${styles[tone]}`}>{children}</div>;
}

export function SectionHeading({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-xl font-bold tracking-tight text-slate-900">{title}</h2>{description && <p className="mt-1 text-[15px] leading-6 text-slate-500">{description}</p>}</div>{action}</div>;
}
