"use client";
import { useEffect, useState } from "react";
import { AvatarUploader } from "@/components/avatar-uploader";
type Topic = { id: string; name: string };
export function MentorProfileForm() {
  const [bio, setBio] = useState(""); const [experienceYears, setExperienceYears] = useState(0);
  const [maxMentees, setMaxMentees] = useState(5); const [topicIds, setTopicIds] = useState<string[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { Promise.all([fetch("/api/topics"), fetch("/api/mentor/profile")]).then(async ([t, p]) => { if (!t.ok || !p.ok) throw new Error(); const topicData = await t.json(); const profileData = await p.json(); setTopics(topicData.topics); const profile = profileData.profile; if (profile) { setBio(profile.bio ?? ""); setExperienceYears(profile.experienceYears); setMaxMentees(profile.maxMentees); setTopicIds(profile.topics.map((x: { topicId: string }) => x.topicId)); } }).catch(() => setMessage("Không tải được dữ liệu hồ sơ.")); }, []);
  function toggle(id: string, checked: boolean) { setTopicIds(p => checked ? [...p, id] : p.filter(x => x !== id)); }
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    try { const r = await fetch("/api/mentor/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bio, experienceYears, maxMentees, topicIds }) }); const data = await r.json(); setMessage(r.ok ? data.message : (data.error ?? "Không thể lưu.")); }
    catch { setMessage("Mất kết nối đến server."); } finally { setBusy(false); }
  }
  return <div className="space-y-6"><AvatarUploader mode="profile"/><form onSubmit={save} className="space-y-5">
    <label className="block font-medium">Giới thiệu bản thân<textarea rows={5} minLength={30} maxLength={2000} required value={bio} onChange={e=>setBio(e.target.value)} placeholder="Tôi có kinh nghiệm hướng dẫn giao tiếp tiếng Anh cho người mới..." className="mt-2 block w-full rounded-lg border p-3" /></label>
    <label className="block font-medium">Số năm kinh nghiệm<input type="number" min={0} max={50} required value={experienceYears} onChange={e=>setExperienceYears(Number(e.target.value))} className="mt-2 block w-full rounded-lg border p-3" /></label>
    <label className="block font-medium">Số Mentee tối đa<input type="number" min={1} max={30} required value={maxMentees} onChange={e=>setMaxMentees(Number(e.target.value))} className="mt-2 block w-full rounded-lg border p-3" /></label>
    <fieldset className="rounded-lg border p-4"><legend className="px-1 font-medium">Chủ đề hướng dẫn (chọn ít nhất 1)</legend>{topics.length === 0 ? <p className="text-[15px] text-amber-700">Chưa có chủ đề. Chạy lệnh seed topics theo README.</p> : topics.map(t => <label key={t.id} className="flex items-center gap-3 py-2"><input type="checkbox" checked={topicIds.includes(t.id)} onChange={e=>toggle(t.id,e.target.checked)} />{t.name}</label>)}</fieldset>
    <button disabled={busy || topics.length === 0} className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? "Đang lưu..." : "Gửi hồ sơ xét duyệt"}</button>
    {message && <p role="status" className="text-[15px] text-slate-700">{message}</p>}
  </form></div>;
}
