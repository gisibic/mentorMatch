import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
export const metadata: Metadata = { title: "Đăng ký" };

type RegisterProps = { searchParams: Promise<{ role?: string | string[] }> };

export default function RegisterPage({ searchParams }: RegisterProps) {
  return <Suspense fallback={<AuthForm mode="register" initialRole="MENTEE" />}>
    <RegisterForm searchParams={searchParams} />
  </Suspense>;
}

async function RegisterForm({ searchParams }: RegisterProps) {
  const params = await searchParams;
  const value = Array.isArray(params.role) ? params.role[0] : params.role;
  return <AuthForm key={value === "MENTOR" ? "MENTOR" : "MENTEE"} mode="register" initialRole={value === "MENTOR" ? "MENTOR" : "MENTEE"} />;
}
