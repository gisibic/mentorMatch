import Link from "next/link";

type StatsItem = { label: string; value: string | number; note: string; href?: string; icon?: string };

export function Welcome({ label, name, description }: { label: string; name: string; description: string }) {
  return <section className="relative overflow-hidden rounded-[24px] border border-[#DDD1FC] bg-gradient-to-r from-[#EEE8FF] via-[#F7F3FF] to-[#FFFFFF] p-6 shadow-[0_18px_42px_rgba(115,86,216,.10)] sm:p-9">
    <div className="pointer-events-none absolute -right-12 -top-12 size-56 rounded-full border-[26px] border-[#DCD2FF]/30" aria-hidden/>
    <div className="pointer-events-none absolute -right-3 bottom-0 size-28 rounded-full bg-[#EDE9FE]/45 blur-2xl" aria-hidden/>
    <div className="relative"><span className="inline-flex rounded-full border border-[#DDD2FF] bg-white/75 px-3 py-1 text-[12px] font-bold tracking-[.13em] text-[#7356D8]">{label}</span><h2 className="mt-5 text-2xl font-extrabold tracking-tight text-[#231C35] sm:text-3xl">Xin chào, {name}! <span aria-hidden className="text-[#754AF7]">✦</span></h2><p className="mt-3 max-w-2xl text-[15px] leading-7 text-[#4E465F]">{description}</p></div>
  </section>;
}
export function Stats({ items }: { items: StatsItem[] }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map((item,index)=>{
    const content = <><div className="flex items-start justify-between gap-3"><span className="text-[15px] font-extrabold text-[#463D59]">{item.label}</span><span className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-[#DDD2FF] bg-[#F4EFFF] text-xl text-[#694CC4] shadow-[0_6px_16px_rgba(115,86,216,.10)]" aria-hidden>{item.icon || ["◈","✦","↗"][index%3]}</span></div><p className="mt-4 text-4xl font-extrabold tracking-tight text-[#231C35] tabular-nums">{item.value}</p><div className="mt-3 flex items-center justify-between gap-3"><span className="text-[14px] leading-6 text-[#5B536E]">{item.note}</span>{item.href && <span className="shrink-0 text-[13px] font-bold text-[#7356D8] transition-transform group-hover:translate-x-1">Xem chi tiết →</span>}</div></>;
    const classes = "group block min-h-[174px] rounded-[20px] border border-[#E0D8EE] bg-white p-5 shadow-[0_10px_26px_rgba(74,57,128,.08)] transition-all duration-150";
    return item.href ? <Link key={item.label} href={item.href} aria-label={`${item.label}: ${item.value}. Xem chi tiết`} className={`${classes} hover:-translate-y-0.5 hover:border-[#C4B5FD] hover:shadow-[0_18px_36px_rgba(115,86,216,.14)]`}>{content}</Link> : <div key={item.label} className={classes}>{content}</div>;
  })}</div>;
}
export function DashboardLinks({ title, description, items }: { title: string; description?: string; items: {label:string;description:string;href:string;icon:string}[] }) {
  return <section className="rounded-[24px] border border-[#E0D8EE] bg-white p-5 shadow-[0_12px_30px_rgba(74,57,128,.08)] sm:p-7"><div><h2 className="text-xl font-extrabold tracking-tight text-[#231C35]">{title}</h2>{description && <p className="mt-2 text-[15px] leading-6 text-[#5B536E]">{description}</p>}</div><div className="mt-6 grid gap-3 md:grid-cols-2">{items.map(item=><Link key={item.href} href={item.href} className="group flex items-center gap-4 rounded-2xl border border-[#E7E0F3] bg-[#FFFEFF] p-4 shadow-[0_6px_16px_rgba(74,57,128,.04)] transition-all hover:border-[#D8CBFC] hover:bg-[#F7F4FF] hover:shadow-[0_12px_24px_rgba(115,86,216,.10)]"><span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-[#E7DDFB] bg-white text-xl font-bold text-[#694CC4] shadow-[0_6px_14px_rgba(115,86,216,.07)]">{item.icon}</span><span className="min-w-0 flex-1"><span className="block text-[15px] font-extrabold text-[#231C35]">{item.label}</span><span className="mt-1 block text-[14px] leading-6 text-[#5D556E]">{item.description}</span></span><span className="text-lg text-[#7356D8] transition-transform group-hover:translate-x-1">→</span></Link>)}</div></section>;
}
export function ComingSoon({ title, description }: { title:string; description:string }) {
  return <aside className="rounded-2xl border border-dashed border-[#CFC0F0] bg-[#FCFAFF] px-5 py-5 shadow-[0_8px_18px_rgba(74,57,128,.05)]"><h2 className="text-[15px] font-extrabold text-[#392A66]">{title} <span className="ml-2 rounded-lg bg-[#EDE9FE] px-2 py-1 text-[12px] text-[#7356D8]">Đang phát triển</span></h2><p className="mt-2 text-[15px] leading-6 text-[#5D556E]">{description}</p></aside>;
}
export function PortalLoading() {
  return <div className="mx-auto max-w-5xl space-y-5 p-3" role="status" aria-label="Đang tải dữ liệu"><div className="h-40 animate-pulse rounded-3xl bg-[#EDE9FE]"/><div className="grid gap-4 sm:grid-cols-3">{[1,2,3].map(i=><div key={i} className="h-36 animate-pulse rounded-2xl bg-[#F0ECF8]"/>)}</div><span className="sr-only">Đang tải...</span></div>;
}
