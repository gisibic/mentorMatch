import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
export async function GET() {
  await connection();
  const user = await currentUser();
  if (user?.role !== "MENTOR") return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  const evidence = await prisma.mentorEvidence.findUnique({ where: { userId: user.id } });
  if (!evidence) return NextResponse.json({ error: "Không tìm thấy tệp." }, { status: 404 });
  return new Response(new Uint8Array(evidence.content), { headers: { "Content-Type": evidence.mimeType, "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(evidence.fileName)}`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox" } });
}
