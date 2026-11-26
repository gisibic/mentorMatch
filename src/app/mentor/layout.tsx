import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { PortalShell } from "@/components/dashboard/portal-shell";
import { PortalLoading } from "@/components/dashboard/dashboard-ui";

export default function MENTORLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PortalLoading />}><ProtectedLayout>{children}</ProtectedLayout></Suspense>;
}
async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("MENTOR");
  return <PortalShell role="MENTOR" fullName={user.fullName} userId={user.id}>{children}</PortalShell>;
}
