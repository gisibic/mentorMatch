import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { BookingManagement } from "@/components/booking-management";
export default function Page() { return <Suspense fallback={<p className="p-6">Đang tải...</p>}><Content/></Suspense>; }
async function Content() { await requireRole("MENTOR"); return <main><BookingManagement role="MENTOR"/></main>; }
