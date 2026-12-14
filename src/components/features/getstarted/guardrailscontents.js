"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Plus, X } from "lucide-react";
import StepShell from "./stepshell";
import { useOnboarding } from "./onboardingcontext";

const MAX_RULES = 20;
const MAX_RULE_CHARS = 50;

export default function GuardrailsStepContents() {
  const router = useRouter();
  const { data, updateData, buildPayload } = useOnboarding();

  const [mustDoInput, setMustDoInput] = useState("");
  const [mustNotInput, setMustNotInput] = useState("");
  const [isLaunching, setIsLaunching] = useState(false);
  const [launched, setLaunched] = useState(false);

  const addRule = (field, value, clear) => {
    const trimmed = value.trim().slice(0, MAX_RULE_CHARS);
    if (!trimmed || data[field].length >= MAX_RULES) return;
    updateData({ [field]: [...data[field], trimmed] });
    clear("");
  };

  const removeRule = (field, index) => {
    updateData({ [field]: data[field].filter((_, i) => i !== index) });
  };

  const handleFinish = (e) => {
    e.preventDefault();
    setIsLaunching(true);
    const payload = buildPayload();
    console.log(payload);

    setTimeout(() => {
      setIsLaunching(false);
      setLaunched(true);
    }, 900);
  };

  return (
    <StepShell
      step={5}
      title="Guardrails & Rules"
      subtitle="Set context boundaries, required behaviors, and strict limits so your agent never guesses."
    >
      {launched && (
        <div className="p-4 mb-6 rounded-xl border bg-green-500/10 border-green-600/30 text-green-900 font-JetBrainReg text-xs flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
          <span>
            &ldquo;{data.agentName || "Aergoos Agent"}&rdquo; - Bara console
            check kor
          </span>
        </div>
      )}

      <form onSubmit={handleFinish} className="w-full">
        {/* strick btnnnn */}
        <div className="mb-7 gsap-step-item">
          <div className="flex items-center justify-between gap-4 p-4 rounded-xl border border-black/15">
            <div>
              <p className="font-JetBrain text-sm text-black">
                Strict Context Only
              </p>
              <p className="font-JetBrainLig text-xs text-black/65 mt-0.5">
                Restrict answers strictly to your provided documents and tools.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={data.strictContextOnly}
              onClick={() =>
                updateData({ strictContextOnly: !data.strictContextOnly })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer ${
                data.strictContextOnly ? "bg-blue" : "bg-black/20"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                  data.strictContextOnly ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
        {/* strick btnnnn */}


        {/* mustttttttt */}
        <div className="mb-7 gsap-step-item">
          <label className="block font-JetBrainReg text-xs uppercase tracking-wider text-black/60 mb-2">
            Must Do
          </label>
          <div className="flex items-center gap-2 mb-1.5">
            <div className="relative flex-1 flex items-center">
              <input
                type="text"
                maxLength={MAX_RULE_CHARS}
                disabled={data.mustDo.length >= MAX_RULES}
                placeholder={
                  data.mustDo.length >= MAX_RULES
                    ? "Maximum 20 rules reached"
                    : "Add a required behavior..."
                }
                value={mustDoInput}
                onChange={(e) =>
                  setMustDoInput(e.target.value.slice(0, MAX_RULE_CHARS))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addRule("mustDo", mustDoInput, setMustDoInput);
                  }
                }}
                className="w-full text-sm text-black font-JetBrainReg bg-transparent outline-none border-b-2 border-black/30 focus:border-blue pb-2 pr-12 placeholder:text-black/40 placeholder:font-JetBrainLig transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
              />
              <span
                className={`absolute right-1 top-1/2 -translate-y-1/2 pb-2 font-JetBrainLig text-xs pointer-events-none select-none ${
                  mustDoInput.length >= MAX_RULE_CHARS
                    ? "text-red-600"
                    : "text-black/45"
                }`}
              >
                {mustDoInput.length}/{MAX_RULE_CHARS}
              </span>
            </div>
            <button
              type="button"
              disabled={data.mustDo.length >= MAX_RULES}
              onClick={() => addRule("mustDo", mustDoInput, setMustDoInput)}
              className="p-2 rounded-full border border-black/20 text-black hover:border-blue hover:text-blue transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Add must do rule"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="flex justify-start mb-3">
            <span
              className={`font-JetBrainLig text-xs ${
                data.mustDo.length >= MAX_RULES
                  ? "text-red-600"
                  : "text-black/45"
              }`}
            >
              {data.mustDo.length}/{MAX_RULES} rules
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.mustDo.map((rule, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue/10 border border-blue/30 text-xs font-JetBrainReg text-black"
              >
                <span>{rule}</span>
                <button
                  type="button"
                  onClick={() => removeRule("mustDo", i)}
                  className="text-black/50 hover:text-black cursor-pointer"
                  aria-label="Remove rule"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
        {/* mustttttttt */}


        {/* must nottttt*/}
        <div className="mb-8 gsap-step-item">
          <label className="block font-JetBrainReg text-xs uppercase tracking-wider text-black/60 mb-2">
            Must Not Do
          </label>
          <div className="flex items-center gap-2 mb-1.5">
            <div className="relative flex-1 flex items-center">
              <input
                type="text"
                maxLength={MAX_RULE_CHARS}
                disabled={data.mustNot.length >= MAX_RULES}
                placeholder={
                  data.mustNot.length >= MAX_RULES
                    ? "Maximum 20 rules reached"
                    : "Add a restriction..."
                }
                value={mustNotInput}
                onChange={(e) =>
                  setMustNotInput(e.target.value.slice(0, MAX_RULE_CHARS))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addRule("mustNot", mustNotInput, setMustNotInput);
                  }
                }}
                className="w-full text-sm text-black font-JetBrainReg bg-transparent outline-none border-b-2 border-black/30 focus:border-blue pb-2 pr-12 placeholder:text-black/40 placeholder:font-JetBrainLig transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
              />
              <span
                className={`absolute right-1 top-1/2 -translate-y-1/2 pb-2 font-JetBrainLig text-xs pointer-events-none select-none ${
                  mustNotInput.length >= MAX_RULE_CHARS
                    ? "text-red-600"
                    : "text-black/45"
                }`}
              >
                {mustNotInput.length}/{MAX_RULE_CHARS}
              </span>
            </div>
            <button
              type="button"
              disabled={data.mustNot.length >= MAX_RULES}
              onClick={() => addRule("mustNot", mustNotInput, setMustNotInput)}
              className="p-2 rounded-full border border-black/20 text-black hover:border-blue hover:text-blue transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Add must not rule"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="flex justify-start mb-3">
            <span
              className={`font-JetBrainLig text-xs ${
                data.mustNot.length >= MAX_RULES
                  ? "text-red-600"
                  : "text-black/45"
              }`}
            >
              {data.mustNot.length}/{MAX_RULES} rules
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.mustNot.map((rule, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/5 border border-black/15 text-xs font-JetBrainReg text-black"
              >
                <span>{rule}</span>
                <button
                  type="button"
                  onClick={() => removeRule("mustNot", i)}
                  className="text-black/50 hover:text-black cursor-pointer"
                  aria-label="Remove rule"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
        {/* must nottttt*/}


        <div className="flex items-center gap-3 gsap-step-item">
          <button
            type="button"
            onClick={() => router.push("/getstarted/tools")}
            className="py-3.5 px-5 rounded-full border border-black/20 text-black font-JetBrainReg text-sm inline-flex items-center justify-center gap-2 hover:border-blue hover:text-blue transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <button
            type="submit"
            disabled={isLaunching}
            className="flex-1 py-3.5 px-6 rounded-full bg-black text-white font-JetBrain text-[16px] tracking-tight flex items-center justify-center gap-2.5 hover:bg-blue duration-300 ease-out cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLaunching ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Launching Agent...
              </span>
            ) : (
              <>
                <span>Finish &amp; Launch</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </StepShell>
  );
}
