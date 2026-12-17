import { Suspense } from "react";
import KnowledgeBase from "@/components/features/dashboard/knowledgebase";

export const metadata = {
  title: "Knowledge Base - Aergoos",
  description: "Knowledge Base page",
};

export default function KnowledgeBasePage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-cream" />}>
      <KnowledgeBase />
    </Suspense>
  );
}
