import { config } from "dotenv";
config({ path: ".env" });
async function main() {
  const { prisma } = await import("../src/lib/prisma");
  const names = [
    ["Giao tiếp hằng ngày", "daily-conversation"],
    ["Giao tiếp phỏng vấn", "job-interview"],
    ["Giao tiếp công sở", "workplace-english"],
    ["Phản xạ hội thoại", "speaking-fluency"],
    ["Phát âm cơ bản", "pronunciation"],
    ["Giao tiếp du lịch", "travel-english"],
  ];
  for (const [name, slug] of names) await prisma.topic.upsert({ where: { slug }, update: { name }, create: { name, slug } });
  console.log(`Đã tạo/kiểm tra ${names.length} chủ đề tiếng Anh.`);
  await prisma.$disconnect();
}
main().catch(err => { console.error(err); process.exit(1); });
