import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PortalLoading } from "@/components/dashboard/dashboard-ui";
import { AdminUserDirectory, type AdminDirectoryUser } from "@/components/dashboard/admin-user-directory";

export default function Page() {
  return <Suspense fallback={<PortalLoading />}><MentorsContent /></Suspense>;
}

async function MentorsContent() {
  await requireRole("ADMIN");
  const users = await prisma.user.findMany({
    where: { role: "MENTOR" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, fullName: true, email: true, status: true, createdAt: true,
      mentor: { select: { approvalStatus: true, experienceYears: true } },
      mentorIntake: { select: { englishLevel: true, skills: true } },
    },
  });
  const data: AdminDirectoryUser[] = users.map(u => ({
    id: u.id,
    name: u.fullName,
    email: u.email,
    status: u.status,
    registeredAt: u.createdAt.toISOString(),
    onboardingDone: Boolean(u.mentorIntake),
    approvalStatus: u.mentor?.approvalStatus ?? null,
    englishLevel: u.mentorIntake?.englishLevel ?? null,
    experienceYears: u.mentor?.experienceYears ?? null,
    skills: u.mentorIntake?.skills ?? [],
  }));
  return <main className="space-y-5">
    <Link href="/admin/dashboard" className="inline-flex text-[15px] font-semibold text-[#6245B9] hover:text-[#4D339D] hover:underline">← Tổng quan Admin</Link>
    <AdminUserDirectory role="MENTOR" users={data} />
  </main>;
}
