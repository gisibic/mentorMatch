import Link from "next/link";

type StatsItem = { label: string; value: string | number; note: string; href?: string; icon?: string };

export function Welcome({ label, name, description }: { label: string; name: string; description: string }) {
  return <section className="relative overflow-hidden rounded-[24px] border border-[#E2D9FF] bg-gradient-to-r from-[#F0EAFF] via-[#F6F2FF] to-[#FFFFFF] p-6 shadow-[0_12px_32px_#7356D80B] sm:p-9">
    <div className="pointer-events-none absolute -right-12 -top-12 size-56 rounded-full border-[26px] border-[#DCD2FF]/30" aria-hidden/>
    <div className="pointer-events-none absolute -right-3 bottom-0 size-28 rounded-full bg-[#EDE9FE]/45 blur-2xl" aria-hidden/>
    <div className="relative"><span className="inline-flex rounded-full border border-[#DDD2FF] bg-white/75 px-3 py-1 text-[12px] font-bold tracking-[.13em] text-[#7356D8]">{label}</span><h2 className="mt-5 text-2xl font-extrabold tracking-tight text-[#332E4A] sm:text-3xl">Xin chào, {name}! <span aria-hidden className="text-[#754AF7]">✦</span></h2><p className="mt-3 max-w-2xl text-[15px] leading-7 text-[#6B6580]">{description}</p></div>
  </section>;
}
export function Stats({ items }: { items: StatsItem[] }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map((item,index)=>{
    const content = <><div className="flex items-start justify-between gap-3"><span className="text-[15px] font-bold text-[#726B84]">{item.label}</span><span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#F1EDFF] text-xl text-[#7356D8]" aria-hidden>{item.icon || ["◈","✦","↗"][index%3]}</span></div><p className="mt-4 text-4xl font-extrabold tracking-tight text-[#302846] tabular-nums">{item.value}</p><div className="mt-3 flex items-center justify-between gap-3"><span className="text-[14px] leading-6 text-[#736B86]">{item.note}</span>{item.href && <span className="shrink-0 text-[13px] font-bold text-[#7356D8] transition-transform group-hover:translate-x-1">Xem chi tiết →</span>}</div></>;
    const classes = "group block min-h-[174px] rounded-[20px] border border-[#E9E5F3] bg-white p-5 shadow-[0_6px_24px_#4A39800A] transition-all duration-150";
    return item.href ? <Link key={item.label} href={item.href} aria-label={`${item.label}: ${item.value}. Xem chi tiết`} className={`${classes} hover:-translate-y-0.5 hover:border-[#C4B5FD] hover:shadow-[0_12px_30px_#7356D819]`}>{content}</Link> : <div key={item.label} className={classes}>{content}</div>;
  })}</div>;
}
export function DashboardLinks({ title, description, items }: { title: string; description?: string; items: {label:string;description:string;href:string;icon:string}[] }) {
  return <section className="rounded-[24px] border border-[#E9E5F3] bg-white p-5 shadow-[0_6px_24px_#4A39800A] sm:p-7"><div><h2 className="text-xl font-extrabold tracking-tight text-[#302846]">{title}</h2>{description && <p className="mt-2 text-[15px] leading-6 text-[#736B86]">{description}</p>}</div><div className="mt-6 grid gap-3 md:grid-cols-2">{items.map(item=><Link key={item.href} href={item.href} className="group flex items-center gap-4 rounded-2xl border border-[#EEEAF5] bg-[#FCFBFF] p-4 transition-all hover:border-[#D8CBFC] hover:bg-[#F7F4FF]"><span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-xl font-bold text-[#7356D8] ring-1 ring-[#E9E5F3]">{item.icon}</span><span className="min-w-0 flex-1"><span className="block text-[15px] font-bold text-[#302846]">{item.label}</span><span className="mt-1 block text-[14px] leading-6 text-[#736C82]">{item.description}</span></span><span className="text-lg text-[#7356D8] transition-transform group-hover:translate-x-1">→</span></Link>)}</div></section>;
}
export function ComingSoon({ title, description }: { title:string; description:string }) {
  return <aside className="rounded-2xl border border-dashed border-[#D9CFF2] bg-[#FBF9FF] px-5 py-5"><h2 className="text-[15px] font-bold text-[#534581]">{title} <span className="ml-2 rounded-lg bg-[#EDE9FE] px-2 py-1 text-[12px] text-[#7356D8]">Đang phát triển</span></h2><p className="mt-2 text-[15px] leading-6 text-[#736C82]">{description}</p></aside>;
}
export function PortalLoading() {
  return <div className="mx-auto max-w-5xl space-y-5 p-3" role="status" aria-label="Đang tải dữ liệu"><div className="h-40 animate-pulse rounded-3xl bg-[#EDE9FE]"/><div className="grid gap-4 sm:grid-cols-3">{[1,2,3].map(i=><div key={i} className="h-36 animate-pulse rounded-2xl bg-[#F0ECF8]"/>)}</div><span className="sr-only">Đang tải...</span></div>;
}
