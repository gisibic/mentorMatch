import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { MenteeAiChat } from "@/components/mentee-ai-chat";

export default function AiChatPage() {
  return <Suspense fallback={<div className="mm-card p-6">Đang mở trợ lý AI...</div>}><Content /></Suspense>;
}
async function Content() {
  await requireRole("MENTEE");
  return <MenteeAiChat />;
}
