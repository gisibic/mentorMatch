import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Dành riêng cho môi trường phát triển: KHÔNG chạy với database Production.
const url = process.env.DATABASE_URL;
const password = process.env.SEED_DEMO_PASSWORD;
if (!url) throw new Error("Thiếu DATABASE_URL trong .env");
if (!password || password.length < 12) throw new Error("Hãy thêm SEED_DEMO_PASSWORD (tối thiểu 12 ký tự) vào .env");
if (process.env.NODE_ENV === "production") throw new Error("Không chạy seed demo trong NODE_ENV=production");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

const topics = [
  ["Giao tiếp hằng ngày", "daily-conversation"],
  ["Giao tiếp phỏng vấn", "job-interview"],
  ["Giao tiếp công sở", "workplace-english"],
  ["Phản xạ hội thoại", "speaking-fluency"],
  ["Phát âm cơ bản", "pronunciation"],
  ["Giao tiếp du lịch", "travel-english"],
] as const;

type MentorData = {
  name: string; years: number; bio: string; topics: string[]; price30: number; price60: number;
  slots: { day: number; start: number; end: number }[];
};
const mentors: MentorData[] = [
  { name: "Demo Nguyễn Thu Hà", years: 4, bio: "Hướng dẫn giao tiếp cơ bản, luyện phản xạ và hội thoại tình huống cho sinh viên A1–B1.", topics: ["daily-conversation", "speaking-fluency", "pronunciation"], price30: 65000, price60: 115000, slots: [{day:1,start:540,end:720},{day:3,start:1080,end:1260}] },
  { name: "Demo Trần Minh Quân", years: 3, bio: "Hướng dẫn trả lời phỏng vấn tiếng Anh và giao tiếp trong môi trường công sở.", topics: ["job-interview", "workplace-english"], price30: 80000, price60: 145000, slots: [{day:2,start:1080,end:1260},{day:6,start:540,end:720}] },
  { name: "Demo Lê Bảo Ngọc", years: 2, bio: "Tập trung phát âm, ngữ điệu và xây dựng sự tự tin cho người mới học.", topics: ["pronunciation", "daily-conversation"], price30: 50000, price60: 90000, slots: [{day:4,start:540,end:720},{day:7,start:900,end:1080}] },
  { name: "Demo Phạm Đức Anh", years: 5, bio: "Thực hành phản xạ hội thoại, tình huống đi du lịch và giao tiếp đa văn hóa.", topics: ["travel-english", "speaking-fluency", "daily-conversation"], price30: 90000, price60: 165000, slots: [{day:3,start:540,end:720},{day:6,start:900,end:1080}] },
  { name: "Demo Đỗ Khánh Linh", years: 3, bio: "Luyện giao tiếp nơi làm việc, thuyết trình ngắn và phản xạ hỏi đáp.", topics: ["workplace-english", "speaking-fluency", "job-interview"], price30: 75000, price60: 135000, slots: [{day:1,start:1080,end:1260},{day:5,start:540,end:720}] },
  { name: "Demo Vũ Hải Nam", years: 1, bio: "Đồng hành với người bắt đầu từ A1, tập trung câu hỏi thông dụng và vốn từ giao tiếp.", topics: ["daily-conversation", "pronunciation"], price30: 45000, price60: 80000, slots: [{day:2,start:540,end:720},{day:7,start:540,end:720}] },
  { name: "Demo Hoàng Mai Phương", years: 4, bio: "Hướng dẫn luyện phỏng vấn xin thực tập, giới thiệu bản thân và công việc.", topics: ["job-interview", "workplace-english", "pronunciation"], price30: 85000, price60: 155000, slots: [{day:4,start:1080,end:1260},{day:6,start:540,end:720}] },
  { name: "Demo Bùi Gia Huy", years: 2, bio: "Thực hành tiếng Anh du lịch và hội thoại hằng ngày theo vai tình huống.", topics: ["travel-english", "daily-conversation"], price30: 55000, price60: 100000, slots: [{day:5,start:1080,end:1260},{day:7,start:900,end:1080}] },
];
const mentees = [
  { name: "Demo Nguyễn Minh Anh", level: "A2" as const, hours: 4, goal: "Muốn tự tin giao tiếp tiếng Anh trong sinh hoạt hằng ngày trong 12 tuần." },
  { name: "Demo Trần Ngọc Mai", level: "B1" as const, hours: 3, goal: "Luyện trả lời phỏng vấn xin thực tập bằng tiếng Anh trong 8 tuần." },
  { name: "Demo Lê Quang Huy", level: "A1" as const, hours: 5, goal: "Học phát âm và các mẫu câu hội thoại cơ bản cho người mới bắt đầu." },
  { name: "Demo Phạm Thu Trang", level: "A2" as const, hours: 3, goal: "Giao tiếp tiếng Anh khi du lịch, hỏi đường, đặt phòng và mua sắm." },
  { name: "Demo Đỗ Hoài Nam", level: "B1" as const, hours: 4, goal: "Nâng cao phản xạ nói và giao tiếp tiếng Anh trong công việc." },
  { name: "Demo Vũ Thanh Hằng", level: "A1" as const, hours: 2, goal: "Tự giới thiệu bản thân và trả lời các câu hỏi quen thuộc bằng tiếng Anh." },
];

async function main() {
  const hash = await bcrypt.hash(password!, 12);
  const topicIds = new Map<string, string>();
  for (const [name, slug] of topics) {
    const t = await prisma.topic.upsert({ where: { slug }, update: {}, create: { slug, name } });
    topicIds.set(slug, t.id);
  }
  const mentorIds: string[] = [];
  const menteeIds: string[] = [];
  let created = 0, skipped = 0;
  for (let i = 0; i < mentors.length; i++) {
    const entry = mentors[i];
    const email = `demo.mentor${String(i+1).padStart(2,"0")}@mentormatch.example`;
    let user = await prisma.user.findUnique({ where: { email } });
    if (user && user.role !== "MENTOR") throw new Error(`Email trùng với vai trò khác: ${email}`);
    if (!user) {
      user = await prisma.user.create({ data: {
        email, fullName: entry.name, passwordHash: hash, role: "MENTOR", status: "ACTIVE",
        mentor: { create: {
          bio: entry.bio, experienceYears: entry.years, maxMentees: 6, approvalStatus: "APPROVED",
          topics: { create: entry.topics.map(slug => ({ topicId: topicIds.get(slug)! })) },
          prices: { create: [
            { duration: 30, amountVnd: entry.price30, isActive: true },
            { duration: 60, amountVnd: entry.price60, isActive: true },
          ] },
          availabilities: { create: entry.slots.map(s => ({ dayOfWeek: s.day, startMin: s.start, endMin: s.end })) },
        } },
      } });
      created++;
    } else skipped++;
    mentorIds.push(user.id);
  }
  for (let i = 0; i < mentees.length; i++) {
    const entry = mentees[i];
    const email = `demo.mentee${String(i+1).padStart(2,"0")}@mentormatch.example`;
    let user = await prisma.user.findUnique({ where: { email } });
    if (user && user.role !== "MENTEE") throw new Error(`Email trùng với vai trò khác: ${email}`);
    if (!user) {
      user = await prisma.user.create({ data: {
        email, fullName: entry.name, passwordHash: hash, role: "MENTEE", status: "ACTIVE",
        mentee: { create: { currentLevel: entry.level, weeklyHours: entry.hours, learningGoal: entry.goal } },
      } });
      created++;
    } else skipped++;
    menteeIds.push(user.id);
  }
  const links = [
    { mentee: 0, mentor: 0, status: "ACCEPTED" as const },
    { mentee: 1, mentor: 1, status: "ACCEPTED" as const },
    { mentee: 2, mentor: 5, status: "ACCEPTED" as const },
    { mentee: 3, mentor: 7, status: "ACCEPTED" as const },
    { mentee: 4, mentor: 4, status: "PENDING" as const },
    { mentee: 5, mentor: 2, status: "PENDING" as const },
  ];
  for (const link of links) {
    const menteeId = menteeIds[link.mentee], mentorId = mentorIds[link.mentor];
    const existing = await prisma.connectionRequest.findFirst({ where: { menteeId, mentorId } });
    if (!existing) await prisma.connectionRequest.create({ data: {
      menteeId, mentorId, status: link.status, message: "[DEMO] Em muốn được Mentor hướng dẫn luyện giao tiếp tiếng Anh.",
    } });
  }
  console.log(`✅ Tạo mới ${created} tài khoản; bỏ qua ${skipped} tài khoản đã có.`);
  console.log("✅ Dữ liệu demo: 8 Mentor, 6 Mentee, 6 cặp kết nối (4 ACCEPTED, 2 PENDING).");
  console.log("✅ Mentor mẫu có 2 mức giá và lịch rảnh; tất cả dữ liệu đều là giả lập.");
  console.log("✅ Mẫu email: demo.mentor01@mentormatch.example / demo.mentee01@mentormatch.example");
}
main().catch(err => { console.error("Seed thất bại:", err); process.exitCode = 1; }).finally(() => prisma.$disconnect());
