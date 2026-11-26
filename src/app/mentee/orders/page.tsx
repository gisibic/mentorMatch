import { Suspense } from "react";
import { requireCompletedMentee } from "@/lib/mentee-onboarding";
import { OrderHistory } from "@/components/order-history";
export default function Page() { return <Suspense fallback={<p className="p-6">Đang tải...</p>}><Content/></Suspense>; }
async function Content() { await requireCompletedMentee(); return <main><OrderHistory/></main>; }
