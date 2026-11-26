"use client";
import { useEffect, useRef, useState } from "react";

export function MentorEvidenceUploader({ onChange }: { onChange?: (exists: boolean) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [mime, setMime] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => { let active = true; fetch("/api/mentor/evidence", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(b => { if (!active) return; setFileName(b?.evidence?.fileName ?? ""); setMime(b?.evidence?.mimeType ?? ""); onChange?.(Boolean(b?.evidence)); }).catch(() => {}); return () => { active = false; }; }, []);
  async function upload(file?: File) {
    setError(""); setNote("");
    if (!file) return;
    const accepted = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
    if (!accepted.includes(file.type) || file.size > 5 * 1024 * 1024 || file.size === 0) { setError("Chỉ chấp nhận PDF, JPG, PNG, WebP tối đa 5 MB."); return; }
    setBusy(true);
    try {
      const data = new FormData(); data.set("file", file);
      const r = await fetch("/api/mentor/evidence", { method: "POST", body: data });
      const b = await r.json(); if (!r.ok) throw new Error(b.error ?? "Upload không thành công.");
      setFileName(b.evidence.fileName); setMime(b.evidence.mimeType); setNote("Đã lưu minh chứng vào hệ thống."); onChange?.(true);
    } catch (e) { setError(e instanceof Error ? e.message : "Lỗi upload."); } finally { setBusy(false); if (ref.current) ref.current.value = ""; }
  }
  return <section className="rounded-2xl border border-[#DDD1F3] bg-[#F9F6FF] p-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-semibold text-[#382B55]">Tệp minh chứng năng lực <span className="text-rose-600">*</span></p><p className="mt-1 text-[13px] text-[#76688E]">Bắt buộc · PDF hoặc ảnh JPG/PNG/WebP · Tối đa 5 MB</p></div>
      <label className={`cursor-pointer rounded-xl bg-[#7356D8] px-4 py-3 text-[15px] font-semibold text-white hover:bg-[#6245C6] ${busy ? "pointer-events-none opacity-60" : ""}`}>{busy ? "Đang tải..." : fileName ? "Thay tệp" : "Tải tệp lên"}<input ref={ref} className="sr-only" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" disabled={busy} onChange={e => void upload(e.target.files?.[0])}/></label></div>
    {fileName ? <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white p-3"><div><p className="break-all text-[15px] font-medium text-[#382B55]">✓ {fileName}</p><p className="text-[13px] text-emerald-700">{mime === "application/pdf" ? "Tài liệu PDF" : "Tệp ảnh"} · Đã tải lên</p></div><a className="text-[15px] font-semibold text-[#7356D8] underline" target="_blank" rel="noopener noreferrer" href="/api/mentor/evidence/file">Xem tệp</a></div> : <p className="mt-3 text-[15px] text-amber-800">Chưa có tệp minh chứng. Không thể hoàn thành hồ sơ Mentor.</p>}
    {error && <p role="alert" className="mt-3 text-[15px] text-red-700">{error}</p>}{note && <p role="status" className="mt-3 text-[15px] text-emerald-700">{note}</p>}
  </section>;
}
