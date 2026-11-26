import { requireRole } from "@/lib/auth";
import { MentorSessionsDashboard } from "@/components/mentor-sessions-dashboard";

export default async function MentorSessionsPage() {
  await requireRole("MENTOR");
  return <MentorSessionsDashboard />;
}
