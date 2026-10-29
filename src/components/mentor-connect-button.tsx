"use client";
import { useState } from "react";
export function MentorConnectButton({ mentorId }: { mentorId: string }) {
 const [message, setMessage] = useState("Tôi muốn luyện tiếng Anh giao tiếp và mong được bạn hướng dẫn."); const [status, setStatus] = useState(""); const [busy, setBusy] = useState(false);
 async function send() { setBusy(true); setStatus(""); try { const r = await fetch("/api/connections", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mentorId, message }) }); const d = await r.json(); setStatus(r.ok ? "Đã gửi yêu cầu kết nối. Hãy vào My Connections để theo dõi." : d.error ?? "Không thể gửi."); } catch { setStatus("Không thể kết nối máy chủ."); } finally { setBusy(false); } }
 return <section className="space-y-3 rounded-xl border border-slate-200 p-4"><h2 className="font-semibold">Gửi yêu cầu kết nối</h2><textarea className="w-full rounded-lg border border-slate-300 p-3" value={message} onChange={e => setMessage(e.target.value)} rows={3} maxLength={500} /><button onClick={send} disabled={busy || message.trim().length < 10} className="rounded-lg bg-blue-700 px-5 py-2 font-semibold text-white disabled:opacity-50">{busy ? "Đang gửi..." : "Gửi yêu cầu"}</button>{status && <p role="status">{status}</p>}</section>;
}
