import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "MentorMatch – Kết nối học tiếng Anh", template: "%s | MentorMatch" },
  description: "Nền tảng kết nối Mentee và Mentor tiếng Anh, khám phá Mentor phù hợp và đặt lịch học trực tiếp.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
