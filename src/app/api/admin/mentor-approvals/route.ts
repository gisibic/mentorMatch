import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET() {
  const user = await currentUser();
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  const mentors = await prisma.mentorProfile.findMany({
    where: { approvalStatus: "PENDING", bio: { not: null } },
    select: { id: true, bio: true, experienceYears: true, maxMentees: true, createdAt: true, user: { select: { fullName: true, email: true } }, topics: { select: { topic: { select: { name: true } } } } },
    orderBy: { updatedAt: "asc" },
  });
  return NextResponse.json({ mentors });
}
