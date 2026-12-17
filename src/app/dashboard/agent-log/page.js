import { Suspense } from "react";
import AgentLog from "@/components/features/dashboard/agentlog";

export const metadata = {
  title: "Agent Log - Aergoos",
  description: "Agent Log page",
};

export default function AgentLogPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-cream" />}>
      <AgentLog />
    </Suspense>
  );
}
