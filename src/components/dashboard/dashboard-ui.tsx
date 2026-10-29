import Link from "next/link";
export function Welcome({ label, name, description }: { label: string; name: string; description: string }) {
  return <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 p-6 text-white shadow-sm sm:p-9"><span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">{label}</span><h1 className="mt-5 text-2xl font-bold sm:text-3xl">Xin chào, {name}! 👋</h1><p className="mt-2 max-w-xl text-sm leading-6 text-blue-50">{description}</p></div>;
}
export function Stats({ items }: { items: { label: string; value: string | number; note: string }[] }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map(item => <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{item.label}</p><p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{item.value}</p><p className="mt-1 text-xs text-slate-500">{item.note}</p></div>)}</div>;
}
export function DashboardLinks({ title, description, items }: { title: string; description?: string; items: { label: string; description: string; href: string; icon: string }[] }) {
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><h2 className="text-xl font-bold">{title}</h2>{description && <p className="mt-1 text-sm text-slate-500">{description}</p>}<div className="mt-5 grid gap-3 md:grid-cols-2">{items.map(item => <Link key={item.href} href={item.href} className="group flex gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50/40"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-700">{item.icon}</span><span className="min-w-0 flex-1"><span className="block font-semibold text-slate-900">{item.label} <span className="text-blue-600 group-hover:translate-x-1">→</span></span><span className="mt-1 block text-xs leading-5 text-slate-500">{item.description}</span></span></Link>)}</div></section>;
}
export function ComingSoon({ title, description }: { title: string; description: string }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-6"><div className="text-sm font-semibold text-slate-800">{title} <span className="ml-2 rounded-md bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700">Đang phát triển</span></div><p className="mt-2 text-sm leading-6 text-slate-500">{description}</p></div>;
}
export function PortalLoading() { return <div className="mx-auto max-w-4xl p-8 text-sm text-slate-500">Đang xác thực tài khoản và tải dữ liệu...</div>; }
