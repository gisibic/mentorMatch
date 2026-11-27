import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { BookingManagement } from "@/components/booking-management";
import { PortalLoading } from "@/components/dashboard/dashboard-ui";
export default function Page() { return <Suspense fallback={<PortalLoading />}><Content /></Suspense>; }
async function Content() { await requireRole("ADMIN"); return <BookingManagement role="ADMIN" />; }
