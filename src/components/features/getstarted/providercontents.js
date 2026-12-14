"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, RefreshCw } from "lucide-react";
import StepShell from "./stepshell";
import { useOnboarding } from "./onboardingcontext";

const PROVIDERS = [
  { id: "openai", name: "OpenAI" },
  { id: "anthropic", name: "Anthropic" },
  { id: "gemini", name: "Google Gemini" },
  { id: "custom", name: "Custom" },
  { id: "test", name: "Test Model" },
];

export default function ProviderStepContents() {
  const router = useRouter();
  const { data, updateData } = useOnboarding();
  const modelsWrapRef = useRef(null);

  const [showKey, setShowKey] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [modelSearch, setModelSearch] = useState("");
  const [error, setError] = useState("");

  const activeProvider =
    PROVIDERS.find((p) => p.id === data.provider) || PROVIDERS[0];


  useGSAP(
    () => {
      if (data.modelsChecked && modelsWrapRef.current) {
        gsap.fromTo(
          modelsWrapRef.current,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
            clearProps: "all",
          }
        );
      }
    },
    { dependencies: [data.modelsChecked] }
  );

  const handleSelectProvider = (providerId) => {
    updateData({
      provider: providerId,
      model: "",
      availableModels: [],
      modelsChecked: false,
    });
    setModelSearch("");
    if (error) setError("");
  };

  const handleCheckModels = () => {
    if (data.provider !== "test" && !data.apiKey.trim()) {
      setError("Enter an API key first to check available models.");
      return;
    }
    if (data.provider === "custom" && !data.customBaseUrl.trim()) {
      setError("Enter a custom Base URL to check available models.");
      return;
    }

    setError("");
    setIsChecking(true);

    setTimeout(async () => {
      try {
        const res = await fetch("/api/providers/models", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: data.provider,
            apiKey: data.apiKey,
            customBaseUrl: data.customBaseUrl,
          }),
        });

        const result = await res.json();

        if (!res.ok) {
          updateData({
            availableModels: [],
            model: "",
            modelsChecked: false,
          });
          setError(result.error || "Could not verify API key.");
          return;
        }

        const fetched = result.models || [];
        updateData({
          availableModels: fetched,
          model: fetched.includes(data.model) ? data.model : fetched[0] || "",
          modelsChecked: true,
        });
      } catch {
        updateData({
          availableModels: [],
          model: "",
          modelsChecked: false,
        });
        setError("Network error while checking available models.");
      } finally {
        setIsChecking(false);
      }
    }, 1000);
  };

  const handleContinue = (e) => {
    e.preventDefault();
    if (data.provider !== "test" && !data.apiKey.trim()) {
      setError("Please enter your provider API key.");
      return;
    }
    if (!data.modelsChecked || data.availableModels.length === 0) {
      setError("Please press Check models first to load available models.");
      return;
    }
    if (!data.model) {
      setError("Please select a model to continue.");
      return;
    }
    setError("");
    router.push("/getstarted/agent");
  };

  const filteredModels = data.availableModels.filter((m) =>
    m.toLowerCase().includes(modelSearch.trim().toLowerCase())
  );

  return (
    <StepShell
      step={1}
      title="Model Provider"
      subtitle="Connect your LLM provider, verify your API key, and select the model powering your agent."
    >
      <form onSubmit={handleContinue} className="w-full">
        {/* providers */}
        <div className="mb-7 gsap-step-item">
          <label className="block font-JetBrainReg text-xs uppercase tracking-wider text-black/60 mb-3">
            Provider Name
          </label>
          <div className="flex flex-wrap gap-2">
            {PROVIDERS.map((p) => {
              const selected = data.provider === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectProvider(p.id)}
                  className={`px-4 py-2 rounded-full text-xs font-JetBrainReg transition-all duration-200 cursor-pointer border ${
                    selected
                      ? "bg-black text-white border-black"
                      : "bg-transparent text-black/80 border-black/20 hover:border-blue hover:text-blue"
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>
        {/* providers */}



        {/* custom api */}
        {data.provider === "custom" && (
          <div className="mb-6 gsap-step-item">
            <label
              htmlFor="custom-base-url"
              className="block font-JetBrainReg text-xs uppercase tracking-wider text-black/60 mb-1"
            >
              Base URL
            </label>
            <input
              id="custom-base-url"
              type="url"
              required
              placeholder="https://api.example.com/v1"
              value={data.customBaseUrl}
              onChange={(e) => {
                updateData({
                  customBaseUrl: e.target.value,
                  modelsChecked: false,
                  availableModels: [],
                  model: "",
                });
                if (error) setError("");
              }}
              className="placeholder:text-black/40 placeholder:font-JetBrainLig text-black font-JetBrainReg bg-transparent outline-none border-b-2 border-black pb-3 focus:border-blue w-full duration-300 ease-in-out"
            />
          </div>
        )}
        {/* custom api */}


        {/* api and check model */}
        <div className="mb-7 gsap-step-item">
          <label
            htmlFor="provider-api-key"
            className="block font-JetBrainReg text-xs uppercase tracking-wider text-black/60 mb-1"
          >
            API Key
          </label>
          <div className="flex items-end gap-3">
            <div className="relative flex-1 flex items-center">
              <input
                id="provider-api-key"
                type={showKey ? "text" : "password"}
                required={data.provider !== "test"}
                placeholder={
                  data.provider === "test"
                    ? "Optional for Test Model"
                    : `Enter your ${activeProvider.name} API key`
                }
                value={data.apiKey}
                onChange={(e) => {
                  updateData({
                    apiKey: e.target.value,
                    modelsChecked: false,
                    availableModels: [],
                    model: "",
                  });
                  if (error) setError("");
                }}
                className="placeholder:text-black/40 placeholder:font-JetBrainLig text-black font-JetBrainReg bg-transparent outline-none border-b-2 border-black pb-3 pr-10 focus:border-blue w-full duration-300 ease-in-out"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                className="absolute right-1 bottom-3 text-black/60 hover:text-black focus:outline-none p-1 transition-colors cursor-pointer"
                aria-label={showKey ? "Hide API key" : "Show API key"}
              >
                {showKey ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleCheckModels}
              disabled={
                isChecking || (data.provider !== "test" && !data.apiKey.trim())
              }
              className="shrink-0 w-36 py-2.5 rounded-full border border-black/25 text-xs font-JetBrain text-black hover:border-blue hover:text-blue transition-colors duration-200 inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isChecking ? "animate-spin" : ""}`}
              />
              <span>{isChecking ? "Checking..." : "Check Models"}</span>
            </button>
          </div>

          {data.modelsChecked && data.availableModels.length > 0 && (
            <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-JetBrainReg text-green-600">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
              <span>
                Connected to {activeProvider.name} —{" "}
                {data.availableModels.length} models available
              </span>
            </p>
          )}
        </div>

        {/* models  */}
        {data.modelsChecked && data.availableModels.length > 0 && (
          <div ref={modelsWrapRef} className="mb-8">
            <div className="flex items-center justify-between mb-3 gap-3">
              <label className="block font-JetBrainReg text-xs uppercase tracking-wider text-black/60">
                Select Model
              </label>
              {data.availableModels.length > 6 && (
                <input
                  type="text"
                  placeholder="Filter models..."
                  value={modelSearch}
                  onChange={(e) => setModelSearch(e.target.value)}
                  className="text-xs font-JetBrainReg text-black bg-transparent border-b border-black/25 focus:border-blue outline-none pb-1 w-40 placeholder:text-black/40"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
              {filteredModels.map((modelId) => {
                const selected = data.model === modelId;
                return (
                  <button
                    key={modelId}
                    type="button"
                    onClick={() => {
                      updateData({ model: modelId });
                      if (error) setError("");
                    }}
                    className={`px-4 py-3 rounded-xl text-left text-xs font-JetBrainReg transition-all duration-200 border cursor-pointer flex items-center justify-between gap-2 ${
                      selected
                        ? "bg-blue/10 border-transparent text-black font-JetBrain "
                        : "bg-transparent border-black/15 text-black/75 hover:border-black/40"
                    }`}
                  >
                    <span className="truncate">{modelId}</span>
                    {selected && (
                      <span className="w-2 h-2 rounded-full bg-green-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {/* models  */}


        {error && (
          <p className="font-JetBrainLig text-xs text-red-600 mb-4">{error}</p>
        )}

        <div className="gsap-step-item">
          <button
            type="submit"
            disabled={!data.modelsChecked || !data.model}
            className="w-full py-3.5 px-6 rounded-full bg-black text-white font-JetBrain text-[16px] tracking-tight flex items-center justify-center gap-2.5 hover:bg-blue duration-300 ease-out cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </StepShell>
  );
}
