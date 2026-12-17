import { Suspense } from "react";
import DashboardSidebar from "@/components/features/dashboard/sidebar";

export default function DashboardLayout({ children }) {
  return (
    <div className="flex h-screen overflow-hidden bg-cream text-black">
      <Suspense
        fallback={
          <aside className="h-screen w-60 shrink-0 border-r border-black/15 bg-cream" />
        }
      >
        <DashboardSidebar />
      </Suspense>
      <div
        data-lenis-prevent
        className="min-w-0 flex-1 overflow-y-auto"
      >
        {children}
      </div>
    </div>
  );
}
