"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AvatarUploader } from "@/components/avatar-uploader";

type Notice = { kind: "success" | "error"; text: string } | null;
const field = "w-full rounded-2xl border border-[#DCD3EA] bg-white px-4 py-3 text-[15px] text-[#31273F] outline-none transition focus:border-[#7356D8] focus:ring-4 focus:ring-[#7356D8]/10 disabled:bg-[#F7F5FA]";
const feedback = (notice: Notice) => notice ? <p role={notice.kind === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm font-medium ${notice.kind === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-[#CFC2EF] bg-[#F4F0FF] text-[#5D41AA]"}`}>{notice.text}</p> : null;

export function AdminProfileEditor({ initialName, initialEmail }: { initialName: string; initialEmail: string }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialName);
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileNotice, setProfileNotice] = useState<Notice>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState<Notice>(null);
  const [showPassword, setShowPassword] = useState(false);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setProfileNotice(null);
    if (fullName.trim().length < 2) { setProfileNotice({ kind: "error", text: "Họ tên phải có ít nhất 2 ký tự." }); return; }
    setProfileBusy(true);
    try {
      const response = await fetch("/api/admin/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullName: fullName.trim() }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Không thể cập nhật hồ sơ.");
      setFullName(data.user.fullName);
      setProfileNotice({ kind: "success", text: "Đã cập nhật họ tên thành công." });
      router.refresh();
    } catch (error) { setProfileNotice({ kind: "error", text: error instanceof Error ? error.message : "Không thể cập nhật." }); }
    finally { setProfileBusy(false); }
  }

  async function savePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPasswordNotice(null);
    if (newPassword.length < 8) { setPasswordNotice({ kind: "error", text: "Mật khẩu mới phải có ít nhất 8 ký tự." }); return; }
    if (newPassword !== confirmPassword) { setPasswordNotice({ kind: "error", text: "Mật khẩu xác nhận không khớp." }); return; }
    setPasswordBusy(true);
    try {
      const response = await fetch("/api/admin/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword, newPassword }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Không thể đổi mật khẩu.");
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
      setPasswordNotice({ kind: "success", text: "Đã đổi mật khẩu. Sử dụng mật khẩu mới trong lần đăng nhập tiếp theo." });
    } catch (error) { setPasswordNotice({ kind: "error", text: error instanceof Error ? error.message : "Không thể đổi mật khẩu." }); }
    finally { setPasswordBusy(false); }
  }

  return <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)]">
    <div className="space-y-6">
      <section className="rounded-[26px] border border-[#E5DCF2] bg-white p-5 shadow-[0_14px_36px_#44316B0C] sm:p-7">
        <div className="mb-5"><h2 className="text-lg font-extrabold text-[#302440]">Ảnh đại diện</h2><p className="mt-1 text-sm text-[#766A84]">Ảnh hiển thị trên thanh điều hướng của Admin.</p></div>
        <AvatarUploader mode="profile" onChange={() => router.refresh()} />
      </section>
      <section className="rounded-[26px] border border-[#E5DCF2] bg-white p-5 shadow-[0_14px_36px_#44316B0C] sm:p-7">
        <h2 className="text-lg font-extrabold text-[#302440]">Thông tin cá nhân</h2><p className="mt-1 mb-6 text-sm text-[#766A84]">Cập nhật tên hiển thị trong hệ thống.</p>
        <form onSubmit={saveProfile} className="space-y-5">
          <div><label htmlFor="admin-full-name" className="mb-2 block text-sm font-bold text-[#453653]">Họ và tên</label><input id="admin-full-name" className={field} value={fullName} maxLength={120} autoComplete="name" onChange={event => setFullName(event.target.value)} required /></div>
          <div><label htmlFor="admin-email" className="mb-2 block text-sm font-bold text-[#453653]">Email đăng nhập</label><input id="admin-email" className={field} value={initialEmail} disabled readOnly /><p className="mt-1.5 text-xs text-[#8D8099]">Email hiện không thể tự thay đổi để bảo vệ tài khoản quản trị.</p></div>
          {feedback(profileNotice)}
          <button type="submit" disabled={profileBusy} className="rounded-2xl bg-[#7356D8] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_20px_#7356D83B] transition hover:bg-[#6347C4] disabled:opacity-60">{profileBusy ? "Đang lưu..." : "Lưu thông tin"}</button>
        </form>
      </section>
    </div>
    <div className="space-y-6">
      <section className="rounded-[26px] border border-[#E5DCF2] bg-white p-5 shadow-[0_14px_36px_#44316B0C] sm:p-7">
        <h2 className="text-lg font-extrabold text-[#302440]">Bảo mật tài khoản</h2><p className="mt-1 mb-6 text-sm text-[#766A84]">Đổi mật khẩu bằng cách xác nhận mật khẩu hiện tại.</p>
        <form className="space-y-4" onSubmit={savePassword}>
          <div><label htmlFor="admin-current-password" className="mb-2 block text-sm font-bold text-[#453653]">Mật khẩu hiện tại</label><input id="admin-current-password" type={showPassword ? "text" : "password"} className={field} value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} autoComplete="current-password" required /></div>
          <div><label htmlFor="admin-new-password" className="mb-2 block text-sm font-bold text-[#453653]">Mật khẩu mới</label><input id="admin-new-password" type={showPassword ? "text" : "password"} className={field} minLength={8} maxLength={72} value={newPassword} onChange={event => setNewPassword(event.target.value)} autoComplete="new-password" required /></div>
          <div><label htmlFor="admin-confirm-password" className="mb-2 block text-sm font-bold text-[#453653]">Nhập lại mật khẩu mới</label><input id="admin-confirm-password" type={showPassword ? "text" : "password"} className={field} value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} autoComplete="new-password" required /></div>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-[#625575]"><input type="checkbox" checked={showPassword} onChange={event => setShowPassword(event.target.checked)} className="accent-[#7356D8]" /> Hiển thị mật khẩu</label>
          {feedback(passwordNotice)}
          <button type="submit" disabled={passwordBusy} className="rounded-2xl border border-[#D6C9EE] bg-[#F1ECFE] px-6 py-3 text-sm font-bold text-[#6948C0] transition hover:bg-[#E9E1FA] disabled:opacity-60">{passwordBusy ? "Đang cập nhật..." : "Đổi mật khẩu"}</button>
        </form>
      </section>
      <section className="rounded-[24px] border border-[#E6DEF3] bg-[#F7F3FF] p-5"><p className="text-xs font-extrabold uppercase tracking-wider text-[#8064C5]">Vai trò tài khoản</p><p className="mt-2 text-lg font-extrabold text-[#3A295D]">Quản trị viên · Admin</p><p className="mt-2 text-sm leading-6 text-[#766A84]">Vai trò và quyền hạn được quản lý bởi hệ thống, không chỉnh sửa tại trang hồ sơ.</p></section>
    </div>
  </div>;
}
