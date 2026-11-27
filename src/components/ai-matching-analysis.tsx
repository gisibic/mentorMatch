"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Analysis = {
  source: "ai" | "rules";
  score: number;
  summary: string;
  strengths: string[];
  caveats: string[];
  firstLesson: string[];
  message?: string;
  cached?: boolean;
};

export function AIMatchingAnalysis({ mentorId, mentorName }: { mentorId: string; mentorName: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function analyze(force = false) {
    if (loading) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setOpen(true);
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/ai/mentor-matching", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mentorId, force }),
        signal: controller.signal,
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "Không thể phân tích Mentor.");
      if (result.source !== "ai" && result.source !== "rules") throw new Error("Dữ liệu phân tích không hợp lệ.");
      setAnalysis(result as Analysis);
    } catch (e) {
      if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Có lỗi xảy ra.");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  return <div className="rounded-[18px] border border-[#E0D8EF] bg-[#FAF9FF] p-4 shadow-[0_5px_16px_rgba(81,58,130,.05)] sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-[15px] font-extrabold text-[#292139]"><span aria-hidden="true" className="text-lg text-[#7356D8]">✦</span> Phân tích mức độ phù hợp</p>
        <p className="mt-1 text-[13px] leading-5 text-[#655B77]">Xem điểm mạnh, điều cần cân nhắc và gợi ý cho buổi học đầu tiên.</p>
      </div>
      <div className="relative inline-flex shrink-0 rounded-full bg-[linear-gradient(145deg,#A779FC_0%,#7C39DB_35%,#4B1C9E_76%,#AE78F9_100%)] p-[2px] shadow-[0_0_0_3px_rgba(151,92,243,.17),0_6px_18px_rgba(94,37,182,.33),0_0_24px_rgba(137,69,235,.17)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_0_3px_rgba(151,92,243,.24),0_10px_26px_rgba(94,37,182,.40),0_0_30px_rgba(137,69,235,.24)]">
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? `Thu gọn phân tích AI của ${mentorName}` : `Phân tích AI Mentor ${mentorName}`}
          onClick={() => {
            if (!open && !analysis) { void analyze(); return; }
            setOpen(v => !v);
          }}
          className="group relative isolate inline-flex min-h-[46px] items-center justify-center gap-3 overflow-hidden rounded-full border border-[#C6A0FF]/55 bg-[linear-gradient(180deg,#5423B6_0%,#853BE4_47%,#B46AF6_86%,#7535D0_100%)] px-5 py-2.5 text-[14px] font-extrabold tracking-[.015em] text-white shadow-[inset_0_2px_3px_rgba(255,255,255,.29),inset_0_-3px_6px_rgba(54,16,122,.40)] transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6D44D6]"
        >
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-0 h-[45%] rounded-b-full bg-gradient-to-b from-white/20 to-transparent" />
          <svg aria-hidden="true" viewBox="0 0 32 32" className="relative size-6 shrink-0 fill-white drop-shadow-[0_0_4px_rgba(255,255,255,.7)]">
            <path d="M12 4.5 14.5 12 22 14.5 14.5 17 12 24.5 9.5 17 2 14.5 9.5 12 12 4.5Z" />
            <path d="M25 2 26.4 6.1 30.5 7.5 26.4 8.9 25 13 23.6 8.9 19.5 7.5 23.6 6.1 25 2Z" />
            <path d="M25.5 21 26.5 24 29.5 25 26.5 26 25.5 29 24.5 26 21.5 25 24.5 24 25.5 21Z" />
          </svg>
          <span className="relative whitespace-nowrap drop-shadow-[0_1px_3px_rgba(49,15,112,.45)]">{open ? "Thu gọn" : analysis ? "Xem phân tích AI" : "Phân tích bằng AI"}</span>
        </button>
      </div>
    </div>
    {open && <div className="mt-4 space-y-4 border-t border-[#E2D8F5] pt-4">
      {loading && <div role="status" className="flex items-center gap-3 rounded-xl border border-[#E3D8FA] bg-white p-4 text-[14px] font-medium text-[#584575]"><span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-[#D8CBF4] border-t-[#7356D8]"/>Đang phân tích dữ liệu Mentor và Mentee...</div>}
      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-[14px] text-red-800">{error}<button type="button" onClick={() => void analyze()} className="ml-2 font-bold underline">Thử lại</button></div>}
      {!loading && analysis && <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className={`rounded-full border px-3 py-1.5 text-[12px] font-extrabold ${analysis.source === "ai" ? "border-[#D4C5F6] bg-[#EDE8FF] text-[#5E3BB0]" : "border-[#DFD6EE] bg-white text-[#655675]"}`}>{analysis.source === "ai" ? "✦ Phân tích từ AI" : "Phân tích từ dữ liệu hồ sơ"}</span>
          <span className="text-[14px] font-extrabold text-[#3B2B58]">Điểm Matching: <span className="text-[#6345BC]">{analysis.score}/100</span></span>
        </div>
        <p className="text-[15px] font-medium leading-7 text-[#3E3451]">{analysis.summary}</p>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-[#DDD4EE] bg-white p-4">
            <h4 className="mb-2 text-[14px] font-extrabold text-[#4F3D7C]">✓ Điểm phù hợp</h4>
            <ul className="list-disc space-y-2 pl-5 text-[14px] leading-6 text-[#51475D]">{analysis.strengths.map((item, i) => <li key={i}>{item}</li>)}</ul>
          </div>
          <div className="rounded-xl border border-[#DDD4EE] bg-white p-4">
            <h4 className="mb-2 text-[14px] font-extrabold text-[#665083]">! Điều cần cân nhắc</h4>
            <ul className="list-disc space-y-2 pl-5 text-[14px] leading-6 text-[#51475D]">{analysis.caveats.map((item, i) => <li key={i}>{item}</li>)}</ul>
          </div>
        </div>
        <div className="rounded-xl border border-[#DDD4EE] bg-white p-4 shadow-[0_5px_16px_rgba(74,57,128,.05)]">
          <h4 className="mb-2 text-[14px] font-extrabold text-[#5941A5]">✦ Gợi ý cho buổi học đầu tiên</h4>
          <ol className="list-decimal space-y-1.5 pl-5 text-[14px] leading-6 text-[#453A5B]">{analysis.firstLesson.map((item, i) => <li key={i}>{item}</li>)}</ol>
        </div>
        {analysis.message && <p className="text-[12px] leading-5 text-[#645B75]">{analysis.message}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[12px] text-[#665C75]">{analysis.cached ? "Đã sử dụng kết quả lưu tạm khi dữ liệu chưa thay đổi." : "Nhận xét tham khảo; Mentor và Mentee cần trao đổi để xác nhận."}</span>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={loading} onClick={() => void analyze(true)} className="rounded-xl border border-[#CFC0EE] bg-white px-3 py-2 text-[13px] font-bold text-[#6041B7] hover:bg-[#F7F4FF] disabled:opacity-50">Phân tích lại</button>
            <Link href={`/mentors/${mentorId}`} className="rounded-xl bg-[#7356D8] px-3 py-2 text-[13px] font-extrabold text-white shadow-[0_8px_18px_rgba(115,86,216,.18)] hover:bg-[#6245C6]">Xem hồ sơ & đặt lịch →</Link>
          </div>
        </div>
      </>}
      {!loading && !analysis && !error && <p className="text-[13px] text-[#5D536D]">Không có dữ liệu phân tích cho {mentorName}.</p>}
    </div>}
  </div>;
}
