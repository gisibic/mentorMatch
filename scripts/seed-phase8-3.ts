import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// DEMO ONLY. Run AFTER resetting a local development database.
// Never call this file from a web route or deploy it as a cron job.
const url = process.env.DATABASE_URL;
const password = process.env.SEED_DEMO_PASSWORD;
if (!url) throw new Error("Thiếu DATABASE_URL trong .env");
if (!password || password.length < 12) throw new Error("Đặt SEED_DEMO_PASSWORD dài tối thiểu 12 ký tự trong .env");
if (process.env.NODE_ENV === "production") throw new Error("Không chạy seed trên môi trường production");
const parsed = new URL(url);
if (!["localhost", "127.0.0.1", "::1", "[::1]"].includes(parsed.hostname)) {
  throw new Error("DỪNG: Seed chỉ được phép chạy với PostgreSQL LOCAL. Không dùng Neon/Vercel!");
}
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

const skill = {
  talk: "SPEAKING", pron: "PRONUNCIATION", listen: "LISTENING",
  vocab: "VOCABULARY", grammar: "GRAMMAR", confidence: "CONFIDENCE",
};
const area = {
  everyday: "EVERYDAY", interview: "INTERVIEW", work: "WORKPLACE",
  travel: "TRAVEL", academic: "ACADEMIC", presentation: "PRESENTATION",
};
const style = { converse: "CONVERSATION", structured: "STRUCTURED", correction: "CORRECTION", roleplay: "ROLEPLAY" };

type Mentor = {
  name: string; level: "B2" | "C1" | "C2"; years: number; bio: string;
  skills: string[]; areas: string[]; levels: string[]; styles: string[];
  topicSlugs: string[]; p30: number; p60: number;
  slots: { offset: number; start: number; end: number }[];
  approval?: "PENDING" | "APPROVED" | "REJECTED";
};
const mentors: Mentor[] = [
  {name:"Demo Nguyễn Thu Hà",level:"C1",years:4,bio:"Luyện giao tiếp, phản xạ và phát âm cho A1–B1.",skills:[skill.talk,skill.pron,skill.confidence],areas:[area.everyday,area.travel],levels:["A1","A2","B1"],styles:[style.converse,style.correction],topicSlugs:["daily-conversation","speaking-fluency","pronunciation"],p30:65000,p60:115000,slots:[{offset:3,start:540,end:720},{offset:8,start:840,end:1020},{offset:15,start:540,end:720}]},
  {name:"Demo Trần Minh Quân",level:"C1",years:3,bio:"Tiếng Anh phỏng vấn, công sở và thuyết trình.",skills:[skill.talk,skill.vocab,skill.confidence],areas:[area.interview,area.work,area.presentation],levels:["A2","B1","B2"],styles:[style.roleplay,style.structured],topicSlugs:["job-interview","workplace-english"],p30:80000,p60:145000,slots:[{offset:4,start:1080,end:1260},{offset:11,start:540,end:720},{offset:19,start:900,end:1080}]},
  {name:"Demo Lê Bảo Ngọc",level:"B2",years:2,bio:"Hướng dẫn nền tảng, phát âm và nghe hiểu cho người mới.",skills:[skill.pron,skill.listen,skill.vocab],areas:[area.everyday,area.academic],levels:["A1","A2"],styles:[style.correction,style.structured],topicSlugs:["pronunciation","daily-conversation"],p30:50000,p60:90000,slots:[{offset:5,start:540,end:720},{offset:12,start:840,end:1020}]},
  {name:"Demo Phạm Đức Anh",level:"C2",years:5,bio:"Hội thoại tiếng Anh khi đi du lịch và tình huống thực tế.",skills:[skill.talk,skill.listen,skill.confidence],areas:[area.travel,area.everyday],levels:["A1","A2","B1"],styles:[style.roleplay,style.converse],topicSlugs:["travel-english","speaking-fluency"],p30:90000,p60:165000,slots:[{offset:6,start:900,end:1080},{offset:13,start:540,end:720}]},
  {name:"Demo Đỗ Khánh Linh",level:"C1",years:4,bio:"Luyện giao tiếp công sở, phản xạ và phỏng vấn thực tập.",skills:[skill.talk,skill.vocab,skill.grammar],areas:[area.work,area.interview],levels:["A2","B1"],styles:[style.roleplay,style.correction],topicSlugs:["workplace-english","job-interview"],p30:75000,p60:135000,slots:[{offset:7,start:540,end:720},{offset:16,start:1080,end:1260}]},
  {name:"Demo Vũ Hải Nam",level:"B2",years:1,bio:"Giao tiếp cơ bản và tăng tự tin cho người mới học.",skills:[skill.talk,skill.pron,skill.confidence],areas:[area.everyday],levels:["A1","A2"],styles:[style.converse,style.structured],topicSlugs:["daily-conversation","pronunciation"],p30:45000,p60:80000,slots:[{offset:3,start:900,end:1080},{offset:10,start:540,end:720}]},
  {name:"Demo Hoàng Mai Phương",level:"C1",years:4,bio:"Thuyết trình, phỏng vấn, nói tự tin.",skills:[skill.talk,skill.grammar,skill.confidence],areas:[area.presentation,area.interview],levels:["B1","B2"],styles:[style.correction,style.roleplay],topicSlugs:["job-interview","workplace-english"],p30:85000,p60:155000,slots:[{offset:9,start:840,end:1020},{offset:17,start:540,end:720}]},
  {name:"Demo Bùi Gia Huy",level:"B2",years:2,bio:"Du lịch, hỏi đường, đặt phòng và giao tiếp đời thường.",skills:[skill.talk,skill.listen,skill.vocab],areas:[area.travel,area.everyday],levels:["A1","A2"],styles:[style.roleplay,style.converse],topicSlugs:["travel-english","daily-conversation"],p30:55000,p60:100000,slots:[{offset:4,start:540,end:720},{offset:14,start:900,end:1080}]},
  {name:"Demo Mentor Đang Chờ Duyệt",level:"B2",years:1,bio:"Hồ sơ chỉ để thử Admin Approval.",skills:[skill.talk],areas:[area.everyday],levels:["A1","A2"],styles:[style.converse],topicSlugs:["daily-conversation"],p30:60000,p60:100000,slots:[],approval:"PENDING"},
  {name:"Demo Mentor Bị Từ Chối",level:"B2",years:0,bio:"Hồ sơ chỉ để thử trạng thái REJECTED.",skills:[skill.talk],areas:[area.everyday],levels:["A1"],styles:[style.structured],topicSlugs:["daily-conversation"],p30:60000,p60:100000,slots:[],approval:"REJECTED"},
];

type Mentee = {name:string;level:"A1"|"A2"|"B1";target:string;hours:number;skills:string[];areas:string[];styles:string[];budget:number;goal:string};
const mentees:Mentee[] = [
  {name:"Demo Nguyễn Minh Anh",level:"A2",target:"B1",hours:4,skills:[skill.talk,skill.pron,skill.confidence],areas:[area.everyday],styles:[style.converse,style.correction],budget:120000,goal:"Tăng phản xạ giao tiếp, nói tự tin sau 3 tháng."},
  {name:"Demo Trần Ngọc Mai",level:"B1",target:"B2",hours:3,skills:[skill.talk,skill.vocab],areas:[area.interview,area.work],styles:[style.roleplay,style.structured],budget:160000,goal:"Chuẩn bị phỏng vấn thực tập trong 8 tuần."},
  {name:"Demo Lê Quang Huy",level:"A1",target:"A2",hours:5,skills:[skill.pron,skill.listen],areas:[area.everyday],styles:[style.correction,style.structured],budget:95000,goal:"Phát âm đúng và nghe câu đơn giản."},
  {name:"Demo Phạm Thu Trang",level:"A2",target:"B1",hours:3,skills:[skill.talk,skill.listen],areas:[area.travel],styles:[style.roleplay,style.converse],budget:110000,goal:"Giao tiếp trong chuyến du lịch nước ngoài."},
  {name:"Demo Đỗ Hoài Nam",level:"B1",target:"B2",hours:4,skills:[skill.talk,skill.grammar],areas:[area.work,area.presentation],styles:[style.correction,style.roleplay],budget:150000,goal:"Nói trôi chảy trong cuộc họp và thuyết trình."},
  {name:"Demo Vũ Thanh Hằng",level:"A1",target:"A2",hours:2,skills:[skill.talk,skill.confidence],areas:[area.everyday],styles:[style.converse],budget:90000,goal:"Tự giới thiệu và hỏi đáp hằng ngày."},
];
const topics = [
  ["Giao tiếp hằng ngày","daily-conversation"], ["Phỏng vấn xin việc","job-interview"],
  ["Tiếng Anh công sở","workplace-english"], ["Luyện phản xạ","speaking-fluency"],
  ["Phát âm","pronunciation"], ["Tiếng Anh du lịch","travel-english"],
] as const;

// Date in Vietnamese local calendar (UTC+7), independent of host timezone.
function dateAfterVN(offset:number):string {
  const localNow = new Date(Date.now() + 7*60*60*1000);
  const day = new Date(Date.UTC(localNow.getUTCFullYear(),localNow.getUTCMonth(),localNow.getUTCDate()+offset));
  return day.toISOString().slice(0,10);
}
async function ensureNoExistingDemo() {
  const n=await prisma.user.count({where:{email:{endsWith:"@mentormatch.example"}}});
  if(n>0) throw new Error(`Đã có ${n} tài khoản demo. Script này dùng sau reset database local; dừng để không trùng dữ liệu.`);
}
async function main(){
  await ensureNoExistingDemo();
  const hash=await bcrypt.hash(password!,12);
  const topicIds=new Map<string,string>();
  for(const [name,slug] of topics){const t=await prisma.topic.upsert({where:{slug},update:{name},create:{name,slug}});topicIds.set(slug,t.id);}
  const mentorIds:string[]=[];const menteeIds:string[]=[];
  for(let i=0;i<mentors.length;i++){
    const m=mentors[i]; const email=`demo.mentor${String(i+1).padStart(2,"0")}@mentormatch.example`;
    const user=await prisma.user.create({data:{email,fullName:m.name,passwordHash:hash,role:"MENTOR",status:"ACTIVE",
      mentor:{create:{bio:m.bio,experienceYears:m.years,maxMentees:6,approvalStatus:m.approval??"APPROVED",
        topics:{create:m.topicSlugs.map(s=>({topicId:topicIds.get(s)!}))},
        prices:{create:[{duration:30,amountVnd:m.p30,isActive:true},{duration:60,amountVnd:m.p60,isActive:true}]},
        dateAvailabilities:{create:m.slots.map(s=>({date:dateAfterVN(s.offset),startMin:s.start,endMin:s.end}))},
      }},
      mentorIntake:{create:{englishLevel:m.level,englishEvidence:"[DEMO] Trình độ tự khai phục vụ kiểm thử",educationLevel:null,institution:null,major:null,degreeNote:null,skills:m.skills,focusAreas:m.areas,teachingLevels:m.levels,teachingStyles:m.styles,introduction:m.bio}}
    }});
    mentorIds.push(user.id);
  }
  for(let i=0;i<mentees.length;i++){
    const m=mentees[i];const email=`demo.mentee${String(i+1).padStart(2,"0")}@mentormatch.example`;
    const user=await prisma.user.create({data:{email,fullName:m.name,passwordHash:hash,role:"MENTEE",status:"ACTIVE",
      mentee:{create:{currentLevel:m.level,weeklyHours:m.hours,learningGoal:m.goal}},
      menteeIntake:{create:{targetLevel:m.target,targetSkills:m.skills,focusAreas:m.areas,learningStyles:m.styles,maxBudgetVnd:m.budget,detailGoal:m.goal}}
    }});
    menteeIds.push(user.id);
  }
  const links=[{mentee:0,mentor:0,status:"ACCEPTED"},{mentee:1,mentor:1,status:"ACCEPTED"},{mentee:2,mentor:5,status:"ACCEPTED"},{mentee:3,mentor:7,status:"ACCEPTED"},{mentee:4,mentor:4,status:"PENDING"},{mentee:5,mentor:2,status:"PENDING"}] as const;
  for(const link of links){await prisma.connectionRequest.create({data:{menteeId:menteeIds[link.mentee],mentorId:mentorIds[link.mentor],status:link.status,message:"[DEMO] Mình muốn học tiếng Anh với Mentor này."}});}
  // A pending group order with 2 real bookings, for checkout/order views.
  // The two slots are 30 minutes each on mentor #1's first available day.
  const firstDate=dateAfterVN(3);const firstStart=540;const dayMs=Date.parse(firstDate+"T00:00:00.000Z")-7*3600000;
  const holdUntil=new Date(Date.now()+15*60*1000);
  const amount1=mentors[0].p30;
  await prisma.$transaction(async tx=>{
    const order=await tx.paymentOrder.create({data:{amountVnd:amount1*2,status:"PENDING"}});
    for(let i=0;i<2;i++){
      const startAt=new Date(dayMs+(firstStart+i*30)*60000);
      const booking=await tx.booking.create({data:{menteeId:menteeIds[0],mentorId:mentorIds[0],startAt,endAt:new Date(startAt.getTime()+30*60000),duration:30,amountVnd:amount1,status:"PENDING_PAYMENT",holdUntil}});
      await tx.paymentOrderItem.create({data:{orderId:order.id,bookingId:booking.id}});
    }
  });
  console.log("✓ Seed Phase 8.3 xong: 10 Mentor (8 APPROVED, 1 PENDING, 1 REJECTED), 6 Mentee, 6 kết nối.");
  console.log("✓ Có MentorIntake / MenteeIntake, giá 30/60, lịch theo ngày thực, 1 đơn PENDING gồm 2 buổi.");
  console.log(`✓ Lịch demo từ ${dateAfterVN(3)} đến ${dateAfterVN(19)} (giờ Việt Nam).`);
  console.log("✓ Demo: demo.mentor01@mentormatch.example / demo.mentee01@mentormatch.example");
  console.log("✓ Mật khẩu: giá trị SEED_DEMO_PASSWORD trong .env (không in mật khẩu).");
  console.log("! Admin: tạo riêng bằng script scripts/create-admin.ts đang có trong project.");
}
main().catch(e=>{console.error("SEED ERROR:",e);process.exitCode=1;}).finally(()=>prisma.$disconnect());
