import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
export async function GET(_req: Request, ctx: { params: Promise<{ userId: string }> }) {
  await connection();
  const user = await currentUser();
  if (user?.role !== "ADMIN") return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  const { userId } = await ctx.params;
  if (!z.string().uuid().safeParse(userId).success) return NextResponse.json({ error: "ID không hợp lệ." }, { status: 400 });
  const evidence = await prisma.mentorEvidence.findUnique({ where: { userId } });
  if (!evidence) return NextResponse.json({ error: "Mentor chưa có tệp minh chứng." }, { status: 404 });
  return new Response(new Uint8Array(evidence.content), { headers: { "Content-Type": evidence.mimeType, "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(evidence.fileName)}`, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox" } });
}
