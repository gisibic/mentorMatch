import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { LearningRoadmap } from "@/components/learning-roadmap";

export default function RoadmapPage() {
  return <Suspense fallback={<div className="mm-card p-6">Đang tải lộ trình học...</div>}><ProtectedRoadmap /></Suspense>;
}
async function ProtectedRoadmap() {
  await requireRole("MENTEE");
  return <LearningRoadmap />;
}
