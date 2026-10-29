import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mentorIntakeSchema } from "@/lib/onboarding-validation";
export async function GET() {
  const user = await currentUser();
  if (user?.role !== "MENTOR") return NextResponse.json({error:"Không có quyền."},{status:403});
  const intake = await prisma.mentorIntake.findUnique({where:{userId:user.id}});
  return NextResponse.json({intake});
}
export async function PUT(req: Request) {
  const user = await currentUser();
  if (user?.role !== "MENTOR") return NextResponse.json({error:"Không có quyền."},{status:403});
  let json: unknown;
  try {json = await req.json();} catch {return NextResponse.json({error:"JSON không hợp lệ."},{status:400});}
  const result = mentorIntakeSchema.safeParse(json);
  if (!result.success) return NextResponse.json({error:result.error.issues[0]?.message || "Thông tin không hợp lệ."},{status:400});
  await prisma.$transaction(async tx => {
    await tx.mentorIntake.upsert({where:{userId:user.id},update:result.data,create:{userId:user.id,...result.data}});
    // Năng lực tiếng Anh và kỹ năng thay đổi: Admin cần đánh giá lại.
    await tx.mentorProfile.update({where:{userId:user.id},data:{approvalStatus:"PENDING"}});
  });
  return NextResponse.json({ok:true,message:"Hồ sơ đã gửi, đang chờ Admin đánh giá năng lực tiếng Anh và xét duyệt."});
}
