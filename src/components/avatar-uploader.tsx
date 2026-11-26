"use client";
import { useEffect, useRef, useState } from "react";

const maxBytes = 512 * 1024;
const accepted = ["image/jpeg", "image/png", "image/webp"];
const classButton = "rounded-xl border border-[#DCD0F6] bg-white px-4 py-2.5 text-[15px] font-semibold text-[#6D51CE] transition hover:bg-[#F5F1FF] disabled:opacity-50";

/** mode=register: parent form picks up hidden file input name=avatar.
 * mode=profile: uploads immediately with the authenticated API. */
export function AvatarUploader({ mode, onChange }: { mode: "register" | "profile"; onChange?: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    if (mode !== "profile") return;
    let active = true;
    fetch("/api/avatar", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(body => {
      if (active && body?.avatarUrl) setSaved(`${body.avatarUrl}?v=${Date.now()}`);
    }).catch(() => {});
    return () => { active = false; };
  }, [mode]);
  useEffect(() => () => { if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview); }, [preview]);
  async function select(file: File | undefined) {
    setError(""); setFeedback("");
    if (!file) return;
    if (!accepted.includes(file.type) || file.size === 0 || file.size > maxBytes) {
      setError("Chọn ảnh JPG, PNG hoặc WebP, dung lượng tối đa 512 KB.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    if (mode === "register") return;
    setBusy(true);
    try {
      const form = new FormData(); form.set("avatar", file);
      const response = await fetch("/api/avatar", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không thể lưu ảnh.");
      setSaved(result.avatarUrl); setFeedback("Đã lưu ảnh đại diện."); onChange?.();
    } catch (e) { setError(e instanceof Error ? e.message : "Lưu ảnh thất bại."); setPreview(null); }
    finally { setBusy(false); }
  }
  async function remove() {
    setError(""); setFeedback("");
    if (mode === "register") {
      if (inputRef.current) inputRef.current.value = "";
      setPreview(null); return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/avatar", { method: "DELETE" });
      if (!response.ok) throw new Error("Không thể xóa ảnh.");
      setSaved(null); setPreview(null); if (inputRef.current) inputRef.current.value = "";
      setFeedback("Đã xóa ảnh đại diện."); onChange?.();
    } catch (e) { setError(e instanceof Error ? e.message : "Không thể xóa ảnh."); }
    finally { setBusy(false); }
  }
  const image = preview ?? saved;
  return <section className="rounded-2xl border border-[#E6DEF5] bg-[#FAF8FF] p-4 sm:p-5" aria-label="Ảnh đại diện">
    <div className="flex items-center gap-4">
      <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-white bg-[#E9E0FD] shadow-sm">
        {image ? <img src={image} alt="Ảnh đại diện của bạn" className="size-full object-cover"/> : <span className="text-3xl font-bold text-[#7356D8]">M</span>}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-[#342C46]">Ảnh đại diện <span className="text-[13px] font-normal text-[#77688F]">(không bắt buộc)</span></p>
        <p className="mt-1 text-[13px] leading-5 text-[#766A85]">JPG, PNG hoặc WebP · Tối đa 512 KB. Ưu tiên ảnh vuông, rõ khuôn mặt.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <label className={`${classButton} ${busy ? "pointer-events-none opacity-50" : "cursor-pointer"}`}>
            {busy ? "Đang lưu..." : image ? "Đổi ảnh" : "Chọn ảnh"}
            <input ref={inputRef} type="file" name={mode === "register" ? "avatar" : undefined} accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={e => void select(e.target.files?.[0])} />
          </label>
          {image && <button type="button" disabled={busy} onClick={() => void remove()} className={classButton}>Xóa ảnh</button>}
        </div>
      </div>
    </div>
    {error && <p role="alert" className="mt-3 text-[15px] text-red-700">{error}</p>}
    {feedback && <p role="status" className="mt-3 text-[15px] text-emerald-700">{feedback}</p>}
  </section>;
}
