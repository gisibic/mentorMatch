import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { OnboardingWizard } from "@/components/onboarding-wizard";
export default function Page(){return <Suspense fallback={<p className="p-8">Đang tải...</p>}><Protected/></Suspense>}
async function Protected(){await requireRole("MENTOR");return <main className="min-h-screen bg-slate-50 p-4 py-12"><OnboardingWizard role="MENTOR"/></main>}
