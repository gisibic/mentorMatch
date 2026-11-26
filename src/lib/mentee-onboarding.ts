import "server-only";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export async function hasCompletedMenteeOnboarding(userId: string): Promise<boolean> {
  // MentorMatch only creates MenteeIntake when all four onboarding steps
  // pass validation and the completed form is saved in a transaction.
  const intake = await prisma.menteeIntake.findUnique({ where: { userId }, select: { id: true } });
  return Boolean(intake);
}
export async function requireCompletedMentee() {
  const user = await requireRole("MENTEE");
  if (!await hasCompletedMenteeOnboarding(user.id)) redirect("/mentee/onboarding");
  return user;
}
