import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { detectEvidenceMime, MAX_EVIDENCE_BYTES } from "@/lib/mentor-evidence";

async function owner() { const user = await currentUser(); return user?.role === "MENTOR" ? user : null; }

export async function GET() {
  const user = await owner();
  if (!user) return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  const evidence = await prisma.mentorEvidence.findUnique({ where: { userId: user.id }, select: { fileName: true, mimeType: true, updatedAt: true } });
  return NextResponse.json({ evidence }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const user = await owner();
  if (!user) return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  if (Number(request.headers.get("content-length") ?? "0") > MAX_EVIDENCE_BYTES + 100000) return NextResponse.json({ error: "Tệp quá 5 MB." }, { status: 413 });
  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: "Không đọc được tệp." }, { status: 400 }); }
  const file = form.get("file");
  if (!(file instanceof File) || !file.size || file.size > MAX_EVIDENCE_BYTES) return NextResponse.json({ error: "Chọn một ảnh hoặc PDF tối đa 5 MB." }, { status: 400 });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = detectEvidenceMime(bytes);
  if (!mime) return NextResponse.json({ error: "Nội dung tệp không phải JPG, PNG, WebP hoặc PDF hợp lệ." }, { status: 400 });
  const extension = file.name.toLowerCase().split(".").pop();
  const extMime: Record<string, string> = { pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
  if (!extension || extMime[extension] !== mime) return NextResponse.json({ error: "Định dạng tệp không khớp với phần mở rộng." }, { status: 400 });
  const fileName = file.name.replace(/[\\/\x00-\x1f]/g, "_").slice(0, 255);
  await prisma.$transaction(async tx => {
    await tx.mentorEvidence.upsert({ where: { userId: user.id }, create: { userId: user.id, fileName, mimeType: mime, content: bytes }, update: { fileName, mimeType: mime, content: bytes } });
    const priorIntake = await tx.mentorIntake.findUnique({ where: { userId: user.id }, select: { id: true } });
    if (priorIntake) await tx.mentorProfile.update({ where: { userId: user.id }, data: { approvalStatus: "PENDING" } });
  });
  return NextResponse.json({ ok: true, evidence: { fileName, mimeType: mime } });
}

export async function DELETE() {
  const user = await owner();
  if (!user) return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
  const intake = await prisma.mentorIntake.findUnique({ where: { userId: user.id }, select: { id: true } });
  if (intake) return NextResponse.json({ error: "Hồ sơ đã nộp phải luôn có tệp minh chứng. Hãy tải tệp thay thế." }, { status: 409 });
  await prisma.mentorEvidence.deleteMany({ where: { userId: user.id } });
  return NextResponse.json({ ok: true });
}
