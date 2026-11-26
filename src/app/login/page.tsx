import { AuthForm } from "@/components/auth-form";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Đăng nhập" };
export default function LoginPage() { return <AuthForm mode="login" />; }
