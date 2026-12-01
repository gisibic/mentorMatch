import { connection, NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ prices: z.array(z.object({ duration: z.union([z.literal(30), z.literal(60)]), amountVnd: z.number().int().min(30000).max(2000000), isActive: z.boolean() })).length(2) });
export async function GET() {
 await connection();
 const user = await currentUser();
 if (user?.role !== "MENTOR") return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
 const profile = await prisma.mentorProfile.findUnique({ where: { userId: user.id }, include: { prices: true } });
 return NextResponse.json({ prices: profile?.prices ?? [], approvalStatus: profile?.approvalStatus });
}
export async function PUT(req: Request) {
 const user = await currentUser();
 if (user?.role !== "MENTOR") return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
 let data: unknown;
 try { data = await req.json(); } catch { return NextResponse.json({ error: "JSON không hợp lệ." }, { status: 400 }); }
 const parsed = schema.safeParse(data);
 if (!parsed.success || new Set(parsed.success ? parsed.data.prices.map(p => p.duration) : []).size !== 2) return NextResponse.json({ error: "Vui lòng nhập giá hợp lệ cho cả 30 và 60 phút (30.000–2.000.000đ)." }, { status: 400 });
 const profile = await prisma.mentorProfile.findUnique({ where: { userId: user.id } });
 if (!profile) return NextResponse.json({ error: "Không tìm thấy hồ sơ Mentor." }, { status: 404 });
 await prisma.$transaction(parsed.data.prices.map(p => prisma.mentorPricing.upsert({ where: { mentorId_duration: { mentorId: profile.id, duration: p.duration } }, create: { mentorId: profile.id, duration: p.duration, amountVnd: p.amountVnd, isActive: p.isActive }, update: { amountVnd: p.amountVnd, isActive: p.isActive } })));
 return NextResponse.json({ ok: true, message: "Đã lưu bảng giá thành công." });
}
