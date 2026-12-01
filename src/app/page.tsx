import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { currentUser } from "@/lib/auth";

/**
 * MentorMatch – Lavender landing page (Phase 9.1)
 * Public landing screen only. Does not modify auth, data, booking or pricing logic.
 * Compatible with Next.js 16 Cache Components: no route segment config.
 */

type IconName = "arrow" | "spark" | "search" | "calendar" | "users" | "shield" | "check" | "clock" | "book" | "chevron" | "star" | "cap" | "menu";

function Icon({ name, size = 20, className = "" }: { name: IconName; size?: number; className?: string }) {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className, "aria-hidden": true as const };
  switch (name) {
    case "arrow": return <svg {...p}><path d="M5 12h14m-6-6 6 6-6 6" /></svg>;
    case "spark": return <svg {...p}><path d="m12 2 1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Z"/><path d="m19 17 .8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8L19 17Z" /></svg>;
    case "search": return <svg {...p}><circle cx="10.8" cy="10.8" r="7.1"/><path d="m16 16 5 5" /></svg>;
    case "calendar": return <svg {...p}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2 2 5-5"/></svg>;
    case "users": return <svg {...p}><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2H3Zm13-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5v1h-3" /></svg>;
    case "shield": return <svg {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4" /></svg>;
    case "check": return <svg {...p}><path d="m5 12 5 5 9-10" /></svg>;
    case "clock": return <svg {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2" /></svg>;
    case "book": return <svg {...p}><path d="M4 5a2 2 0 0 1 2-2h14v17H6a2 2 0 0 1-2-2V5Zm0 13a2 2 0 0 1 2-2h14M8 8h8m-8 4h6" /></svg>;
    case "chevron": return <svg {...p}><path d="m9 18 6-6-6-6" /></svg>;
    case "star": return <svg {...p}><path d="m12 2 3 6.3 7 .9-5.1 5 1.2 7-6.1-3.3-6.1 3.3 1.2-7L2 9.2l7-.9L12 2Z" /></svg>;
    case "cap": return <svg {...p}><path d="m2 9 10-5 10 5-10 5L2 9Zm4 3v5c3 3 9 3 12 0v-5m4-3v7" /></svg>;
    case "menu": return <svg {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
  }
}

function Brand() {
  return <Link href="/" aria-label="MentorMatch - Trang chủ" className="group inline-flex shrink-0 items-center gap-2 sm:gap-3">
    <span className="relative grid size-9 sm:size-10 place-items-center overflow-hidden rounded-[13px] bg-[#7356D8] shadow-[0_12px_24px_rgba(115,86,216,.26)] ring-1 ring-white/15">
      <span className="font-sans text-xl font-black tracking-[-.035em] text-white">M<span className="text-[#EDE9FE]">.</span></span>
      <span className="pointer-events-none absolute right-0 top-0 size-4 rounded-bl-full bg-white/15" />
    </span>
    <span className="text-base font-extrabold tracking-[-.018em] sm:text-[20px] text-[#241D37]">Mentor<span className="text-[#7356D8]">Match</span></span>
  </Link>;
}

function ButtonLink({ href, children, secondary = false, className = "" }: { href: string; children: ReactNode; secondary?: boolean; className?: string }) {
  return <Link href={href} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-[14px] px-6 text-[15px] font-bold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7356D8] ${secondary ? "border border-[#D1C4EB] bg-white text-[#433A57] shadow-[0_8px_20px_rgba(58,36,95,.07)] hover:border-[#BDAAEE] hover:bg-[#FBF9FF]" : "bg-[#7356D8] text-white shadow-[0_14px_28px_rgba(115,86,216,.26)] hover:-translate-y-0.5 hover:bg-[#6245C6] hover:shadow-[0_14px_28px_rgba(115,86,216,.27)]"} ${className}`}>
    {children}
  </Link>;
}

async function HeaderActions() {
  const user = await currentUser();
  const dashboard = user?.role === "ADMIN" ? "/admin/dashboard" : user?.role === "MENTOR" ? "/mentor/dashboard" : "/mentee/dashboard";
  if (user) return <ButtonLink href={dashboard} className="max-sm:!px-3">Vào Dashboard <Icon name="arrow" size={16}/></ButtonLink>;
  return <div className="flex items-center gap-2 sm:gap-3">
    <Link href="/login" className="rounded-xl px-3 py-3 text-[15px] font-bold text-[#433A57] transition-colors hover:text-[#7356D8]">Đăng nhập</Link>
    <ButtonLink href="/register?role=MENTEE" className="max-sm:!hidden !min-h-10 !rounded-xl !px-4 sm:!px-5">Bắt đầu ngay <Icon name="arrow" size={15}/></ButtonLink>
  </div>;
}

const steps = [
  { num: "01", title: "Tạo hồ sơ", text: "Chia sẻ trình độ, kỹ năng cần cải thiện và mục tiêu học tập.", icon: "book" as IconName },
  { num: "02", title: "Khám phá Mentor", text: "Xem hồ sơ Mentor đã được duyệt và gợi ý theo mức độ phù hợp.", icon: "search" as IconName },
  { num: "03", title: "Kết nối & chọn lịch", text: "Chọn khung giờ rảnh; nếu chưa kết nối, hệ thống lưu lịch chờ.", icon: "users" as IconName },
  { num: "04", title: "Xác nhận buổi học", text: "Khi Mentor chấp nhận và giờ còn trống, lịch được xác nhận.", icon: "calendar" as IconName },
];

function HeroIllustration() {
  return <div aria-label="Minh họa giao diện quản lý Mentor và chọn lịch học" className="relative mx-auto w-full max-w-[530px] lg:ml-auto">
    <div className="absolute -left-8 top-[16%] size-40 rounded-full bg-[#DBCBFF]/45 blur-3xl" aria-hidden />
    <div className="absolute -right-7 bottom-[8%] size-52 rounded-full bg-[#C9C6F9]/45 blur-3xl" aria-hidden />
    <div className="relative rounded-[28px] border border-[#DDD1FC] bg-white p-4 shadow-[0_28px_78px_rgba(71,47,128,.15)] sm:p-6">
      <div className="flex items-center justify-between border-b border-[#F0EBFA] pb-4">
        <div className="flex items-center gap-2"><span className="grid size-9 place-items-center rounded-xl bg-[#F0EAFF] text-[#7356D8]"><Icon name="calendar" size={19}/></span><div><p className="text-[13px] font-extrabold text-[#231C35]">Lịch học của bạn</p><p className="text-[12px] font-medium text-[#5C546F]">Không gian học tập cá nhân</p></div></div>
        <span className="rounded-full border border-[#D4C7F8] bg-[#F5F0FF] px-2.5 py-1 text-[12px] font-extrabold text-[#6547BF] shadow-[0_6px_14px_rgba(115,86,216,.08)]">1:1 Mentoring</span>
      </div>
      <div className="mt-5 rounded-2xl border border-[#E6DCF7] bg-[#F8F6FF] p-4 shadow-[0_10px_22px_rgba(74,57,128,.07)] sm:p-5">
        <div className="flex items-start justify-between gap-2"><div><p className="text-[12px] font-bold uppercase tracking-[.16em] text-[#7762AA]">BUỔI HỌC TIẾNG ANH</p><h3 className="mt-1.5 text-lg font-extrabold text-[#231C35] sm:text-xl">Speaking Practice</h3><p className="mt-1 text-[13px] font-medium text-[#5E566E]">Luyện giao tiếp cùng Mentor</p></div><span className="rounded-lg bg-white px-2.5 py-1.5 text-[12px] font-bold text-[#267C60] shadow-sm">Đã xác nhận</span></div>
        <div className="mt-5 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-[#EDE6F8] bg-white p-3 shadow-[0_6px_14px_rgba(74,57,128,.04)]"><p className="text-[12px] text-[#746B85]">Thời lượng</p><p className="mt-1 text-[13px] font-extrabold text-[#2B243F]">60 phút</p></div>
          <div className="rounded-xl border border-[#EDE6F8] bg-white p-3 shadow-[0_6px_14px_rgba(74,57,128,.04)]"><p className="text-[12px] text-[#746B85]">Hình thức</p><p className="mt-1 text-[13px] font-extrabold text-[#2B243F]">1 kèm 1</p></div>
          <div className="rounded-xl border border-[#EDE6F8] bg-white p-3 shadow-[0_6px_14px_rgba(74,57,128,.04)]"><p className="text-[12px] text-[#746B85]">Mục tiêu</p><p className="mt-1 text-[13px] font-extrabold text-[#2B243F]">Tự tin nói</p></div>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between"><h4 className="text-[13px] font-extrabold text-[#322944]">Chọn ngày học phù hợp</h4><span className="text-[12px] font-semibold text-[#7565A4]">Lịch minh họa</span></div>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {[["T2", "12"], ["T3", "13"], ["T4", "14"], ["T5", "15"], ["T6", "16"]].map(([day, date], i) => <div key={day} className={`flex flex-col items-center gap-2 rounded-[13px] border py-3 ${i === 2 ? "border-[#7356D8] bg-[#7356D8] text-white shadow-[0_8px_18px_rgba(115,86,216,.18)]" : "border-[#F0EBF8] bg-white text-[#756A83]"}`}><span className="text-[12px] font-semibold">{day}</span><span className="text-[15px] font-extrabold">{date}</span></div>)}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">{["09:00", "14:00", "19:30"].map((time, i) => <div key={time} className={`rounded-xl border px-2 py-2.5 text-center text-[13px] font-bold ${i === 2 ? "border-[#C9B8FF] bg-[#F3EEFF] text-[#7356D8]" : "border-[#EEEAF5] bg-white text-[#756A86]"}`}>{time}</div>)}</div>
      <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#D2EBDD] bg-[#F3FCF8] p-3 text-[12px] font-semibold text-[#2F6B54] shadow-[0_8px_18px_rgba(47,107,84,.06)]"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#D9F4E8]"><Icon name="check" size={14}/></span>Thời gian được xác nhận sau khi Mentor chấp nhận kết nối.</div>
    </div>
    <div className="absolute -bottom-5 -left-4 hidden items-center gap-2.5 rounded-2xl border border-[#DFD4F2] bg-white px-4 py-3 shadow-[0_16px_32px_rgba(64,45,117,.12)] sm:flex"><span className="grid size-9 place-items-center rounded-xl bg-[#F0EAFF] text-[#7356D8]"><Icon name="spark" size={18}/></span><div><p className="text-[13px] font-extrabold text-[#261F39]">Matching cá nhân hóa</p><p className="text-[12px] font-medium text-[#5D556F]">Gợi ý Mentor theo nhu cầu</p></div></div>
  </div>;
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return <div className="mx-auto max-w-2xl text-center"><span className="text-[12px] font-extrabold uppercase tracking-[.2em] text-[#7556DC]">{eyebrow}</span><h2 className="mt-3 text-2xl font-extrabold leading-[1.22] tracking-[-.02em] text-[#332C49] sm:text-4xl">{title}</h2>{description && <p className="mt-4 text-[15px] leading-7 text-[#736C81] sm:text-base">{description}</p>}</div>;
}

export default function HomePage() {
  return <div className="min-h-screen overflow-x-hidden bg-[#FBFAFF] text-[#332C49]">
    <div className="pointer-events-none absolute inset-x-0 top-0 h-[720px] bg-[radial-gradient(ellipse_at_83%_18%,#F0EAFF_0%,transparent_48%),radial-gradient(ellipse_at_8%_40%,#F7F3FF_0%,transparent_43%)]" aria-hidden />
    <div className="relative">
      <header className="border-b border-[#EBE5F4]/80 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex h-[78px] max-w-[1200px] items-center justify-between gap-2 px-4 sm:gap-4 sm:px-8">
          <Brand />
          <nav aria-label="Điều hướng trang chủ" className="hidden items-center gap-8 lg:flex"><a href="#cach-hoat-dong" className="text-[15px] font-bold text-[#5A526C] transition hover:text-[#7356D8]">Cách hoạt động</a><a href="#loi-ich" className="text-[15px] font-bold text-[#5A526C] transition hover:text-[#7356D8]">Lợi ích</a><a href="#vai-tro" className="text-[15px] font-bold text-[#5A526C] transition hover:text-[#7356D8]">Dành cho ai?</a></nav>
          <Suspense fallback={<ButtonLink href="/login" secondary className="max-sm:!px-3">Đăng nhập <Icon name="arrow" size={16}/></ButtonLink>}><HeaderActions /></Suspense>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-[1200px] items-center gap-14 px-5 pb-24 pt-16 sm:px-8 sm:pt-20 lg:grid-cols-[1fr_1.03fr] lg:gap-12 lg:pb-32 lg:pt-24">
          <div className="relative z-10 max-w-[585px]">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E1D7FB] bg-[#F5F0FF] px-3.5 py-2 text-[12px] font-extrabold tracking-[.075em] text-[#7356D8]"><Icon name="spark" size={14}/> HỌC TIẾNG ANH THEO CÁCH CỦA BẠN</div>
            <h1 className="mt-7 text-[clamp(2.75rem,5vw,4.2rem)] font-extrabold leading-[1.11] tracking-[-.02em] text-[#211A34]">Tự tin tiếng Anh,<br/><span className="text-[#7356D8]">cùng người đồng hành phù hợp.</span></h1>
            <p className="mt-7 max-w-[490px] text-[15px] leading-8 text-[#4E465F] sm:text-[17px]">Khám phá Mentor tiếng Anh phù hợp với mục tiêu của bạn. Kết nối, chọn lịch rảnh và bắt đầu hành trình học 1 kèm 1 thật đơn giản.</p>
            <div className="mt-9 flex flex-wrap items-center gap-3"><ButtonLink href="/register?role=MENTEE">Tìm Mentor của bạn <Icon name="arrow" size={18}/></ButtonLink><ButtonLink href="/login" secondary>Đã có tài khoản</ButtonLink></div>
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 text-[12px] font-semibold text-[#5D556F]"><span className="inline-flex items-center gap-2"><span className="text-[#7356D8]"><Icon name="check" size={17}/></span>Mentor được xét duyệt</span><span className="inline-flex items-center gap-2"><span className="text-[#7356D8]"><Icon name="check" size={17}/></span>Lịch học linh hoạt</span><span className="inline-flex items-center gap-2"><span className="text-[#7356D8]"><Icon name="check" size={17}/></span>Đặt lịch trực tiếp</span></div>
          </div>
          <HeroIllustration />
        </section>

        <section id="cach-hoat-dong" className="scroll-mt-20 border-y border-[#EEEAF6] bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8"><SectionHeading eyebrow="ĐƠN GIẢN VÀ RÕ RÀNG" title="Bắt đầu học chỉ với 4 bước" description="Từ việc tìm người hướng dẫn đến xác nhận lịch học, tất cả đều được tổ chức trong một quy trình dễ theo dõi." />
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{steps.map((step) => <div key={step.num} className="group relative rounded-[22px] border border-[#DFD4F2] bg-[#FFFEFF] p-6 shadow-[0_10px_24px_rgba(82,53,150,.06)] transition duration-200 hover:-translate-y-1 hover:border-[#D5C5FA] hover:shadow-[0_18px_38px_rgba(82,53,150,.07)]"><div className="flex items-center justify-between"><span className="grid size-[52px] place-items-center rounded-2xl bg-[#F1ECFF] text-[#7356D8]"><Icon name={step.icon} size={24}/></span><span className="text-2xl font-extrabold tracking-[-.02em] text-[#7A4DED]">{step.num}</span></div><h3 className="mt-6 text-[17px] font-extrabold text-[#231C35]">{step.title}</h3><p className="mt-2.5 text-[15px] leading-7 text-[#575063]">{step.text}</p></div>)}</div>
          </div>
        </section>

        <section id="loi-ich" className="scroll-mt-20 py-20 sm:py-24"><div className="mx-auto max-w-[1200px] px-5 sm:px-8"><SectionHeading eyebrow="TRẢI NGHIỆM CÁ NHÂN HÓA" title="Tập trung vào điều bạn thực sự cần" description="MentorMatch giúp việc tìm Mentor và sắp xếp lịch học trở nên rõ ràng hơn, không cần thao tác qua nhiều nền tảng." />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <Feature icon="spark" title="Gợi ý phù hợp với bạn" description="So khớp kỹ năng, mục tiêu, trình độ và phong cách học để đề xuất Mentor phù hợp." detail="Matching theo nhu cầu" />
            <Feature icon="calendar" title="Lịch học linh hoạt" description="Xem những ngày Mentor đã mở lịch, chọn nhiều buổi và quản lý lịch đã xác nhận." detail="Chọn giờ nhanh chóng" />
            <Feature icon="shield" title="Kết nối có kiểm soát" description="Hồ sơ Mentor được Admin duyệt và yêu cầu kết nối được Mentor xác nhận." detail="Minh bạch trạng thái" />
          </div></div></section>

        <section id="vai-tro" className="scroll-mt-20 pb-24 sm:pb-28"><div className="mx-auto max-w-[1200px] px-5 sm:px-8"><div className="grid gap-5 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-[28px] border border-[#D5C7FA] bg-[#F0EBFF] p-8 shadow-[0_16px_34px_rgba(115,86,216,.10)] sm:p-10"><div className="absolute -right-10 -top-10 size-48 rounded-full border-[30px] border-white/30" aria-hidden/><span className="relative grid size-12 place-items-center rounded-2xl bg-white text-[#7356D8]"><Icon name="cap" size={24}/></span><h2 className="relative mt-6 text-2xl font-extrabold tracking-[-.015em] text-[#241D37]">Bạn đang muốn học tiếng Anh?</h2><p className="relative mt-3 max-w-[390px] text-[15px] leading-7 text-[#5B536E]">Tạo hồ sơ Mentee, khám phá Mentor, gửi yêu cầu kết nối và chọn những buổi học phù hợp với lịch của bạn.</p><Link href="/register?role=MENTEE" className="relative mt-6 inline-flex items-center gap-2 text-[15px] font-extrabold text-[#7356D8] hover:underline">Bắt đầu với vai trò Mentee <Icon name="arrow" size={17}/></Link></div>
          <div className="relative overflow-hidden rounded-[28px] border border-[#DDD4EC] bg-white p-8 shadow-[0_14px_30px_rgba(74,57,128,.08)] sm:p-10"><div className="absolute -right-10 -top-10 size-48 rounded-full border-[30px] border-[#F7F3FF]" aria-hidden/><span className="relative grid size-12 place-items-center rounded-2xl bg-[#F3EFFF] text-[#7356D8]"><Icon name="users" size={24}/></span><h2 className="relative mt-6 text-2xl font-extrabold tracking-[-.015em] text-[#241D37]">Bạn muốn đồng hành cùng học viên?</h2><p className="relative mt-3 max-w-[390px] text-[15px] leading-7 text-[#5B536E]">Tạo hồ sơ Mentor, gửi duyệt, thiết lập lịch rảnh và nhận lịch học sau khi được phê duyệt.</p><Link href="/register?role=MENTOR" className="relative mt-6 inline-flex items-center gap-2 text-[15px] font-extrabold text-[#7356D8] hover:underline">Bắt đầu với vai trò Mentor <Icon name="arrow" size={17}/></Link></div>
        </div></div></section>

        <section className="bg-[#F1ECFF] py-16 sm:py-20"><div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-7 px-5 sm:px-8 md:flex-row md:items-center"><div><span className="text-[12px] font-extrabold uppercase tracking-[.18em] text-[#7356D8]">BẮT ĐẦU HÀNH TRÌNH CỦA BẠN</span><h2 className="mt-3 max-w-[600px] text-2xl font-extrabold tracking-[-.015em] text-[#231C35] sm:text-3xl">Một Mentor phù hợp có thể tạo nên khác biệt lớn.</h2><p className="mt-3 text-[15px] leading-6 text-[#59516A]">Đăng ký MentorMatch và bắt đầu xây dựng lộ trình học tiếng Anh của riêng bạn.</p></div><ButtonLink href="/register?role=MENTEE" className="shrink-0">Tạo tài khoản <Icon name="arrow" size={18}/></ButtonLink></div></section>
      </main>

      <footer className="border-t border-[#EEE8F5] bg-white"><div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center"><Brand/><p className="text-[13px] leading-6 text-[#5C546F]">© {2026} MentorMatch · Nền tảng kết nối Mentor và Mentee tiếng Anh.</p><div className="flex gap-5 text-[13px] font-semibold text-[#746A86]"><Link href="/login" className="hover:text-[#7356D8]">Đăng nhập</Link><Link href="/register" className="hover:text-[#7356D8]">Đăng ký</Link></div></div></footer>
    </div>
  </div>;
}

function Feature({ icon, title, description, detail }: { icon: IconName; title: string; description: string; detail: string }) {
  return <article className="rounded-[24px] border border-[#DDD4EC] bg-white p-7 shadow-[0_14px_32px_rgba(67,40,115,.08)]"><div className="flex items-center justify-between"><span className="grid size-12 place-items-center rounded-2xl bg-[#F2EDFF] text-[#7356D8]"><Icon name={icon} size={23}/></span><Icon name="star" size={17} className="text-[#7D52E1]"/></div><h3 className="mt-6 text-lg font-extrabold text-[#3C3152]">{title}</h3><p className="mt-3 min-h-[84px] text-[15px] leading-7 text-[#575063]">{description}</p><span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-extrabold text-[#7356D8]"><Icon name="check" size={15}/>{detail}</span></article>;
}
