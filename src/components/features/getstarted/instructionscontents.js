"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import StepShell from "./stepshell";
import { useOnboarding } from "./onboardingcontext";

const MAX_ROLE_LENGTH = 100;
const MAX_INSTRUCTIONS_LENGTH = 1000;
const TONES = [
  "Professional",
  "Friendly",
  "Concise",
  "Technical",
  "Empathetic",
];

export default function InstructionsStepContents() {
  const router = useRouter();
  const { data, updateData } = useOnboarding();
  const [error, setError] = useState("");

  const handleContinue = (e) => {
    e.preventDefault();
    const trimmed = data.agentRole.trim();
    if (!trimmed) {
      setError("Please define your agent's role.");
      return;
    }
    if (trimmed.length > MAX_ROLE_LENGTH) {
      setError(`Agent role must be ${MAX_ROLE_LENGTH} characters or fewer.`);
      return;
    }
    if (data.customInstructions.length > MAX_INSTRUCTIONS_LENGTH) {
      setError(
        `Custom instructions must be ${MAX_INSTRUCTIONS_LENGTH} characters or fewer.`
      );
      return;
    }
    setError("");
    router.push("/getstarted/tools");
  };

  return (
    <StepShell
      step={3}
      title="Role & Instructions"
      subtitle="Define how your agent speaks, its primary role, and any custom instructions it should follow."
    >
      <form onSubmit={handleContinue} className="w-full">
        {/* role*/}
        <div className="flex flex-col justify-start gap-1 mb-6 gsap-step-item">
          <label
            htmlFor="agent-role"
            className="font-JetBrainReg text-xs uppercase tracking-wider text-black/60 mb-1"
          >
            Agent Role
          </label>
          <div className="relative flex items-center">
            <input
              id="agent-role"
              name="agentRole"
              type="text"
              required
              maxLength={MAX_ROLE_LENGTH}
              placeholder="e.g. Technical Customer Support Specialist"
              value={data.agentRole}
              onChange={(e) => {
                const val = e.target.value.slice(0, MAX_ROLE_LENGTH);
                updateData({ agentRole: val });
                if (error) setError("");
              }}
              className="placeholder:text-black/50 placeholder:font-JetBrainReg text-black font-JetBrainReg bg-transparent outline-none border-b-2 border-black pb-3 pr-16 focus:border-blue w-full duration-300 ease-in-out"
            />
            <span
              className={`absolute right-1 top-1/2 -translate-y-1/2 pb-3 font-JetBrainLig text-xs pointer-events-none select-none ${
                data.agentRole.length >= MAX_ROLE_LENGTH
                  ? "text-red-600"
                  : "text-black/45"
              }`}
            >
              {data.agentRole.length}/{MAX_ROLE_LENGTH}
            </span>
          </div>
        </div>
        {/* role*/}


        {/* tone */}
        <div className="mb-7 gsap-step-item">
          <label className="block font-JetBrainReg text-xs uppercase tracking-wider text-black/60 mb-3">
            Tone of Voice
          </label>
          <div className="flex flex-wrap gap-2">
            {TONES.map((tone) => {
              const selected = data.tone === tone;
              return (
                <button
                  key={tone}
                  type="button"
                  onClick={() => updateData({ tone })}
                  className={`px-4 py-2 rounded-full text-xs font-JetBrainReg transition-all duration-200 cursor-pointer border ${
                    selected
                      ? "bg-black text-white border-black"
                      : "bg-transparent text-black/80 border-black/20 hover:border-blue hover:text-blue"
                  }`}
                >
                  {tone}
                </button>
              );
            })}
          </div>
        </div>
        {/* tone */}
        
        {/* instruction */}
        <div className="mb-8 gsap-step-item">
          <label
            htmlFor="custom-instructions"
            className="block font-JetBrainReg text-xs uppercase tracking-wider text-black/60 mb-2"
          >
            Custom Instructions
          </label>
          <div className="relative">
            <textarea
              id="custom-instructions"
              rows={4}
              maxLength={MAX_INSTRUCTIONS_LENGTH}
              placeholder="Describe how your agent should greet users, structure answers, or handle escalations..."
              value={data.customInstructions}
              onChange={(e) => {
                const val = e.target.value.slice(0, MAX_INSTRUCTIONS_LENGTH);
                updateData({ customInstructions: val });
                if (error) setError("");
              }}
              className="w-full p-4 pb-8 rounded-xl bg-transparent border border-black/20 focus:border-blue outline-none text-sm font-JetBrainReg text-black placeholder:text-black/40 placeholder:font-JetBrainLig resize-none transition-colors duration-200"
            />
            <span
              className={`absolute right-3.5 bottom-3 font-JetBrainLig text-xs pointer-events-none select-none ${
                data.customInstructions.length >= MAX_INSTRUCTIONS_LENGTH
                  ? "text-red-600"
                  : "text-black/45"
              }`}
            >
              {data.customInstructions.length}/{MAX_INSTRUCTIONS_LENGTH}
            </span>
          </div>
        </div>
        {/* instruction */}


        {error && (
          <p className="font-JetBrainLig text-xs text-red-600 mb-4">{error}</p>
        )}

        <div className="flex items-center gap-3 gsap-step-item">
          <button
            type="button"
            onClick={() => router.push("/getstarted/agent")}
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
