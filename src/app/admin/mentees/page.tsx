import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PortalLoading } from "@/components/dashboard/dashboard-ui";
import { AdminUserDirectory, type AdminDirectoryUser } from "@/components/dashboard/admin-user-directory";

export default function Page() {
  return <Suspense fallback={<PortalLoading />}><MenteesContent /></Suspense>;
}

async function MenteesContent() {
  await requireRole("ADMIN");
  const users = await prisma.user.findMany({
    where: { role: "MENTEE" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, fullName: true, email: true, status: true, createdAt: true,
      mentee: { select: { currentLevel: true, learningGoal: true } },
      menteeIntake: { select: { targetLevel: true, targetSkills: true } },
    },
  });
  const data: AdminDirectoryUser[] = users.map(u => ({
    id: u.id,
    name: u.fullName,
    email: u.email,
    status: u.status,
    registeredAt: u.createdAt.toISOString(),
    currentLevel: u.mentee?.currentLevel ?? null,
    targetLevel: u.menteeIntake?.targetLevel ?? null,
    onboardingDone: Boolean(u.menteeIntake),
    goal: u.mentee?.learningGoal ?? null,
    skills: u.menteeIntake?.targetSkills ?? [],
  }));
  return <main className="space-y-5">
    <Link href="/admin/dashboard" className="inline-flex text-[15px] font-semibold text-[#6245B9] hover:text-[#4D339D] hover:underline">← Tổng quan Admin</Link>
    <AdminUserDirectory role="MENTEE" users={data} />
  </main>;
}
