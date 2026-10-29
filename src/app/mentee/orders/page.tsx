import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { OrderHistory } from "@/components/order-history";
export default function Page() { return <Suspense fallback={<p className="p-6">Đang tải...</p>}><Content/></Suspense>; }
async function Content() { await requireRole("MENTEE"); return <main><OrderHistory/></main>; }
