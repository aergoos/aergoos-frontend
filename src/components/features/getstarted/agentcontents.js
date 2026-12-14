"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import StepShell from "./stepshell";
import { useOnboarding } from "./onboardingcontext";

const MAX_NAME_LENGTH = 40;
const SUGGESTIONS = ["Aergoos Support", "Atlas", "Nova", "Concierge"];

export default function AgentStepContents() {
  const router = useRouter();
  const { data, updateData } = useOnboarding();
  const [error, setError] = useState("");

  const handleContinue = (e) => {
    e.preventDefault();
    const trimmed = data.agentName.trim();
    if (!trimmed) {
      setError("Please give your agent a name.");
      return;
    }
    if (trimmed.length > MAX_NAME_LENGTH) {
      setError(`Agent name must be ${MAX_NAME_LENGTH} characters or fewer.`);
      return;
    }
    setError("");
    router.push("/getstarted/instructions");
  };

  return (
    <StepShell
      step={2}
      title="Agent Name"
      subtitle="Give your support agent a clear identity customers will recognize."
    >
      <form onSubmit={handleContinue} className="w-full">
        <div className="flex flex-col justify-start gap-1 mb-5 gsap-step-item">
          <label
            htmlFor="agent-name"
            className="font-JetBrainReg text-xs uppercase tracking-wider text-black/60 mb-1"
          >
            Agent Name
          </label>
          <div className="relative flex items-center">
            <input
              id="agent-name"
              name="agentName"
              type="text"
              required
              maxLength={MAX_NAME_LENGTH}
              placeholder="e.g. Aergoos Support"
              value={data.agentName}
              onChange={(e) => {
                const val = e.target.value.slice(0, MAX_NAME_LENGTH);
                updateData({ agentName: val });
                if (error) setError("");
              }}
              className="placeholder:text-black/50 placeholder:font-JetBrainReg text-black font-JetBrainReg bg-transparent outline-none border-b-2 border-black pb-3 pr-14 focus:border-blue w-full duration-300 ease-in-out"
            />
            <span
              className={`absolute right-1 top-1/2 -translate-y-1/2 pb-3 font-JetBrainLig text-xs pointer-events-none select-none ${
                data.agentName.length >= MAX_NAME_LENGTH
                  ? "text-red-600"
                  : "text-black/45"
              }`}
            >
              {data.agentName.length}/{MAX_NAME_LENGTH}
            </span>
          </div>
        </div>

        {/* name suggestions */}
        <div className="mb-8 gsap-step-item">
          <span className="block font-JetBrainLig text-xs text-black/50 mb-2.5">
            Quick suggestions
          </span>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  updateData({ agentName: name });
                  if (error) setError("");
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-JetBrainReg border transition-colors cursor-pointer ${
                  data.agentName === name
                    ? "bg-black text-white border-black"
                    : "border-black/20 text-black/75 hover:border-blue hover:text-blue"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        {/* name suggestions */}

        {error && (
          <p className="font-JetBrainLig text-xs text-red-600 mb-4">{error}</p>
        )}

        <div className="flex items-center gap-3 gsap-step-item">
          <button
            type="button"
            onClick={() => router.push("/getstarted/provider")}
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
