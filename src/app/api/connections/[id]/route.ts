import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
const schema = z.object({ status: z.enum(["ACCEPTED", "REJECTED", "CANCELLED"]) });
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
 const user = await currentUser(); if (!user || user.role === "ADMIN") return NextResponse.json({ error: "Không có quyền." }, { status: 403 });
 const { id } = await params;
 let json: unknown; try { json = await req.json(); } catch { return NextResponse.json({ error: "JSON không hợp lệ." }, { status: 400 }); }
 const parsed = schema.safeParse(json); if (!parsed.success) return NextResponse.json({ error: "Trạng thái không hợp lệ." }, { status: 400 });
 const { status } = parsed.data;
 const allowed = status === "CANCELLED" ? user.role === "MENTEE" : user.role === "MENTOR";
 if (!allowed) return NextResponse.json({ error: "Không có quyền cập nhật trạng thái này." }, { status: 403 });
 const result = await prisma.connectionRequest.updateMany({ where: { id, status: "PENDING", ...(user.role === "MENTEE" ? { menteeId: user.id } : { mentorId: user.id }) }, data: { status } });
 if (result.count !== 1) return NextResponse.json({ error: "Yêu cầu không tồn tại hoặc đã được xử lý." }, { status: 409 });
 return NextResponse.json({ ok: true });
}
