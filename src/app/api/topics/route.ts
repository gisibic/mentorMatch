import { connection, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET() {
  await connection();
  const topics = await prisma.topic.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return NextResponse.json({ topics });
}
