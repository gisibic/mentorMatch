import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { AvailabilityEditor } from "@/components/availability-editor";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-[#DED5EF] bg-white p-6 text-[15px] font-semibold text-[#544765] shadow-[0_8px_24px_rgba(60,42,102,.07)]">
          Đang tải lịch rảnh...
        </div>
      }
    >
      <Content />
    </Suspense>
  );
}

async function Content() {
  await requireRole("MENTOR");

  return (
    <main className="mx-auto max-w-[1400px] space-y-5 pb-12">
      <header className="relative overflow-hidden rounded-[22px] border border-[#D9CDF3] bg-gradient-to-r from-[#F0EAFF] via-[#FAF8FF] to-white px-5 py-5 shadow-[0_12px_30px_rgba(76,52,130,.09)] sm:px-7 sm:py-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-24 h-52 w-52 rounded-full border-[26px] border-white/45"
        />
        <div className="relative flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between xl:gap-10">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-[#D6C7F5] bg-white text-[#6B4BC8] shadow-[0_7px_20px_rgba(115,86,216,.11)] sm:size-14">
              <svg
                aria-hidden="true"
                width="27"
                height="27"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M7 3v4M17 3v4M3 10h18" />
                <path d="m8 15 2.2 2.2L16 12" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-extrabold uppercase tracking-[.12em] text-[#6746B5]">
                QUẢN LÝ THỜI GIAN
              </p>
              <h1 className="mt-1.5 text-[clamp(1.55rem,2.35vw,2.1rem)] font-extrabold leading-tight tracking-[-.02em] text-[#221A34]">
                Xếp lịch rảnh
              </h1>
              <p className="mt-2 max-w-[650px] text-[14px] font-medium leading-6 text-[#524660] sm:text-[15px]">
                Mở lịch cho nhiều ngày và khung giờ cùng lúc. Chỉ những giờ đã mở mới có thể được đặt lịch học.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 xl:max-w-[375px] xl:justify-end" aria-label="Quy trình xếp lịch">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D9CEF1] bg-white/90 px-3 py-2 text-[12px] font-bold text-[#493D63] shadow-[0_4px_12px_rgba(76,52,130,.05)]">
              <span className="text-[#6C4BC6]">01</span> Chọn ngày
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D9CEF1] bg-white/90 px-3 py-2 text-[12px] font-bold text-[#493D63] shadow-[0_4px_12px_rgba(76,52,130,.05)]">
              <span className="text-[#6C4BC6]">02</span> Chọn giờ
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D9CEF1] bg-white/90 px-3 py-2 text-[12px] font-bold text-[#493D63] shadow-[0_4px_12px_rgba(76,52,130,.05)]">
              <span className="text-[#6C4BC6]">03</span> Áp dụng
            </span>
          </div>
        </div>
      </header>

      <AvailabilityEditor />
    </main>
  );
}
