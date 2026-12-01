import { connection, NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { menteeIntakeSchema } from "@/lib/onboarding-validation";
export async function GET() {
 await connection();
 const user = await currentUser();
 if (user?.role!=="MENTEE") return NextResponse.json({error:"Không có quyền."},{status:403});
 const [intake, profile] = await Promise.all([prisma.menteeIntake.findUnique({where:{userId:user.id}}),prisma.menteeProfile.findUnique({where:{userId:user.id}})]);
 return NextResponse.json({intake,profile});
}
export async function PUT(req: Request) {
 const user = await currentUser();
 if (user?.role!=="MENTEE") return NextResponse.json({error:"Không có quyền."},{status:403});
 let json:unknown;
 try {json=await req.json();} catch {return NextResponse.json({error:"JSON không hợp lệ."},{status:400});}
 const r=menteeIntakeSchema.safeParse(json);
 if (!r.success) return NextResponse.json({error:r.error.issues[0]?.message||"Thông tin không hợp lệ."},{status:400});
 const {currentLevel,weeklyHours,detailGoal,...data}=r.data;
 await prisma.$transaction(async tx=>{
   await tx.menteeProfile.upsert({where:{userId:user.id},update:{currentLevel,weeklyHours,learningGoal:detailGoal},create:{userId:user.id,currentLevel,weeklyHours,learningGoal:detailGoal}});
   await tx.menteeIntake.upsert({where:{userId:user.id},update:{...data,detailGoal},create:{userId:user.id,...data,detailGoal}});
 });
 return NextResponse.json({ok:true});
}
