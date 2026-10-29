export default function Loading() {
  return <div className="animate-pulse space-y-6" role="status" aria-live="polite" aria-label="Đang tải nội dung">
    <div className="h-36 rounded-3xl bg-slate-200 sm:h-44" />
    <div className="grid gap-4 sm:grid-cols-3">{[0,1,2].map(i=><div key={i} className="h-28 rounded-2xl bg-slate-200/80" />)}</div>
    <div className="h-64 rounded-2xl border border-slate-200 bg-white p-6"><div className="mb-5 h-6 w-44 rounded bg-slate-200" /><div className="space-y-4">{[0,1,2].map(i=><div key={i} className="h-10 rounded-xl bg-slate-100" />)}</div></div>
    <span className="sr-only">Đang tải trang, vui lòng chờ</span>
  </div>;
}
