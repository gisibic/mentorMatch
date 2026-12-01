import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { mentorIntakeSchema } from "@/lib/onboarding-validation";
export async function GET() {
  await connection();
  const user = await currentUser();
  if (user?.role !== "MENTOR") return NextResponse.json({error:"Không có quyền."},{status:403});
  const [intake, evidence, profile] = await Promise.all([
    prisma.mentorIntake.findUnique({where:{userId:user.id}}),
    prisma.mentorEvidence.findUnique({where:{userId:user.id},select:{fileName:true,mimeType:true}}),
    prisma.mentorProfile.findUnique({where:{userId:user.id},select:{approvalStatus:true,experienceYears:true}}),
  ]);
  return NextResponse.json({intake,evidence,profile},{headers:{"Cache-Control":"no-store"}});
}
export async function PUT(req: Request) {
  const user = await currentUser();
  if (user?.role !== "MENTOR") return NextResponse.json({error:"Không có quyền."},{status:403});
  let json: unknown;
  try {json = await req.json();} catch {return NextResponse.json({error:"JSON không hợp lệ."},{status:400});}
  const result = mentorIntakeSchema.safeParse(json);
  if (!result.success) return NextResponse.json({error:result.error.issues[0]?.message || "Thông tin không hợp lệ."},{status:400});
  const evidence = await prisma.mentorEvidence.findUnique({ where: { userId: user.id }, select: { id: true } });
  if (!evidence) return NextResponse.json({error:"Bạn cần tải ảnh hoặc PDF minh chứng năng lực trước khi gửi hồ sơ."},{status:400});
  await prisma.$transaction(async tx => {
    await tx.mentorIntake.upsert({where:{userId:user.id},update:result.data,create:{userId:user.id,...result.data}});
    // Năng lực tiếng Anh và kỹ năng thay đổi: Admin cần đánh giá lại.
    await tx.mentorProfile.update({where:{userId:user.id},data:{approvalStatus:"PENDING"}});
  });
  return NextResponse.json({ok:true,message:"Hồ sơ đã gửi, đang chờ Admin đánh giá năng lực tiếng Anh và xét duyệt."});
}
