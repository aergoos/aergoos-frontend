import { Suspense } from "react";
import Chat from "@/components/features/dashboard/chat";

export const metadata = {
  title: "Chat - Aergoos",
  description: "Chat page",
};

export default function ChatPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-cream" />}>
      <Chat />
    </Suspense>
  );
}
