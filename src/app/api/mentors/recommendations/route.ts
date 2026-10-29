import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LEVELS } from "@/lib/onboarding-options";

function similarity(wanted:string[], offered:string[], max:number){
 if (!wanted.length || !offered.length) return 0;
 return Math.round(max * wanted.filter(x=>offered.includes(x)).length/wanted.length);
}
export async function GET(request:Request){
 const user=await currentUser();
 if(user?.role!=="MENTEE")return NextResponse.json({error:"Chỉ Mentee được xem gợi ý."},{status:403});
 const url=new URL(request.url);
 const q=(url.searchParams.get("q")??"").trim().slice(0,80);
 const topicId=url.searchParams.get("topicId")||"";
 const maxPrice=Number(url.searchParams.get("maxPrice")||0);
 if(!Number.isFinite(maxPrice)||maxPrice<0)return NextResponse.json({error:"Ngân sách không hợp lệ"},{status:400});
 const [mentee,intake,profiles]=await Promise.all([
  prisma.menteeProfile.findUnique({where:{userId:user.id}}),
  prisma.menteeIntake.findUnique({where:{userId:user.id}}),
  prisma.mentorProfile.findMany({where:{approvalStatus:"APPROVED",user:{status:"ACTIVE",role:"MENTOR",...(q?{fullName:{contains:q,mode:"insensitive" as const}}:{})},prices:{some:{isActive:true,...(maxPrice>0?{amountVnd:{lte:maxPrice}}:{})}},...(topicId?{topics:{some:{topicId}}}:{})},include:{user:{select:{fullName:true}},topics:{include:{topic:true}},prices:{where:{isActive:true}}},take:100})
 ]);
 const intakes=await prisma.mentorIntake.findMany({where:{userId:{in:profiles.map(p=>p.userId)}}});
 const lookup=new Map(intakes.map(m=>[m.userId,m]));
 const mentors=profiles.map(p=>{
  const mi=lookup.get(p.userId);const topics=p.topics.map(t=>({id:t.topic.id,name:t.topic.name}));
  const minPrice=Math.min(...p.prices.map(v=>v.amountVnd));
  const reasons:string[]=[];
  let score=0;
  if(intake){
    const skill=similarity(intake.targetSkills,mi?.skills??[],30);score+=skill;
    if(skill)reasons.push(`Đáp ứng ${intake.targetSkills.filter(x=>mi?.skills.includes(x)).length}/${intake.targetSkills.length} kỹ năng cần cải thiện`);
    const area=similarity(intake.focusAreas,mi?.focusAreas??[],25);score+=area;
    if(area)reasons.push("Phù hợp chủ đề học tập bạn lựa chọn");
    const level=mi?.englishLevel && ["B2","C1","C2"].includes(mi.englishLevel) && mi.teachingLevels.includes(mentee?.currentLevel??"") && LEVELS.indexOf(mi.englishLevel as typeof LEVELS[number])>LEVELS.indexOf((mentee?.currentLevel??"A1") as typeof LEVELS[number])?15:0;score+=level;
    if(level)reasons.push(`Khai báo tiếng Anh ${mi?.englishLevel}, hướng dẫn người học trình độ ${mentee?.currentLevel} (chưa xác minh)`);
    const style=similarity(intake.learningStyles,mi?.teachingStyles??[],10);score+=style;
    if(style)reasons.push("Có phong cách dạy phù hợp");
    const effectiveBudget=maxPrice>0?maxPrice:intake.maxBudgetVnd;
    const budget=effectiveBudget && effectiveBudget>0?(minPrice<=effectiveBudget?10:0):5;score+=budget;
    if(budget)reasons.push("Có mức học phí phù hợp hoặc đã công bố giá");
    const exp=Math.min(10,Math.round(p.experienceYears*2));score+=exp;
    if(exp)reasons.push(`${p.experienceYears} năm kinh nghiệm`);
  }else{
    // Mentee cũ: xếp hạng dựa trên thông tin đã có, tránh giả định kỹ năng và trình độ.
    const topic=topicId?(topics.some(t=>t.id===topicId)?60:0):Math.min(60,topics.length*15);
    const budget=maxPrice>0?(minPrice<=maxPrice?25:0):15;
    const experience=Math.min(15,p.experienceYears*3);
    score=topic+budget+experience;
    reasons.push("Xếp hạng cơ bản: chủ đề, bảng giá và kinh nghiệm. Hoàn thành onboarding để gợi ý chính xác hơn.");
  }
  return {id:p.userId,name:p.user.fullName,bio:p.bio,experienceYears:p.experienceYears,prices:p.prices.map(x=>({duration:x.duration,amountVnd:x.amountVnd})),topics,score,reasons,menteeLevel:mentee?.currentLevel??"A1",matchingVersion:intake?"enhanced-v2":"basic-v1"};
 }).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name)).slice(0,5);
 return NextResponse.json({mentors,scoringNote:intake?"Matching V2: kỹ năng 30, mục tiêu 25, trình độ 15, phong cách 10, học phí 10, kinh nghiệm 10.":"Matching cơ bản. Hoàn thành /mentee/onboarding để sử dụng Matching V2."});
}
