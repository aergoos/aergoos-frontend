import React from "react";
import { OnboardingProvider } from "@/components/features/getstarted/onboardingcontext";

export default function GetStartedLayout({ children }) {
  return (
    <div className="min-h-screen bg-white text-black selection:bg-blue selection:text-white">
      <OnboardingProvider>{children}</OnboardingProvider>
    </div>
  );
}
