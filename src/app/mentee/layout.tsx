import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { PortalShell } from "@/components/dashboard/portal-shell";
import { PortalLoading } from "@/components/dashboard/dashboard-ui";

export default function MENTEELayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PortalLoading />}><ProtectedLayout>{children}</ProtectedLayout></Suspense>;
}
async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("MENTEE");
  return <PortalShell role="MENTEE" fullName={user.fullName} userId={user.id}>{children}</PortalShell>;
}
