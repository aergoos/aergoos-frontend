"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Globe,
  Webhook,
  Ticket,
  Mail,
  Database,
  Check,
} from "lucide-react";
import StepShell from "./stepshell";
import { useOnboarding } from "./onboardingcontext";

const AVAILABLE_TOOLS = [
  {
    id: "knowledge-base",
    name: "Knowledge Base",
    desc: "Search uploaded docs, PDFs, and help articles.",
    icon: BookOpen,
  },
  {
    id: "live-api",
    name: "Live API Calls",
    desc: "Query your backend endpoints for real-time data.",
    icon: Webhook,
  },
  {
    id: "web-search",
    name: "Web Search",
    desc: "Look up live public documentation and pages.",
    icon: Globe,
  },
  {
    id: "ticket-escalation",
    name: "Ticket Escalation",
    desc: "Hand off complex issues to human support.",
    icon: Ticket,
  },
  {
    id: "email-replies",
    name: "Email Follow-ups",
    desc: "Send summaries and status updates via email.",
    icon: Mail,
  },
  {
    id: "order-lookup",
    name: "Record Lookup",
    desc: "Fetch account, billing, or order status.",
    icon: Database,
  },
];

export default function ToolsStepContents() {
  const router = useRouter();
  const { data, updateData } = useOnboarding();

  const toggleTool = (id) => {
    const exists = data.tools.includes(id);
    const next = exists
      ? data.tools.filter((t) => t !== id)
      : [...data.tools, id];
    updateData({ tools: next });
  };

  const handleContinue = (e) => {
    e.preventDefault();
    router.push("/getstarted/guardrails");
  };

  return (
    <StepShell
      step={4}
      title="Available Tools"
      subtitle="Select the capabilities your agent can use when answering user questions."
    >
      <form onSubmit={handleContinue} className="w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 gsap-step-item">
          {AVAILABLE_TOOLS.map((tool) => {
            const Icon = tool.icon;
            const enabled = data.tools.includes(tool.id);
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => toggleTool(tool.id)}
                className={`p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 ${
                  enabled
                    ? "bg-blue/10 border-blue text-black"
                    : "bg-transparent border-black/15 text-black/75 hover:border-black/40"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      enabled
                        ? "bg-black text-white"
                        : "bg-black/5 text-black/70"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                      enabled
                        ? "bg-blue border-blue text-white"
                        : "border-black/25"
                    }`}
                  >
                    {enabled && <Check className="w-3 h-3" />}
                  </span>
                </div>
                <div>
                  <p className="font-JetBrain text-sm text-black">{tool.name}</p>
                  <p className="font-JetBrainLig text-xs text-black/65 mt-0.5 leading-snug">
                    {tool.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 gsap-step-item">
          <button
            type="button"
            onClick={() => router.push("/getstarted/instructions")}
            className="py-3.5 px-5 rounded-full border border-black/20 text-black font-JetBrainReg text-sm inline-flex items-center justify-center gap-2 hover:border-blue hover:text-blue transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button
            type="submit"
            className="flex-1 py-3.5 px-6 rounded-full bg-black text-white font-JetBrain text-[16px] tracking-tight flex items-center justify-center gap-2.5 hover:bg-blue duration-300 ease-out cursor-pointer"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </StepShell>
  );
}
