"use client";

import React, { createContext, useContext, useState } from "react";

const INITIAL_STATE = {
  provider: "openai",
  apiKey: "",
  customBaseUrl: "",
  model: "",
  availableModels: [],
  modelsChecked: false,
  agentName: "",
  agentRole: "",
  tone: "Professional",
  customInstructions: "",
  tools: ["knowledge-base", "live-api"],
  strictContextOnly: false,
  mustDo: [],
  mustNot: [],
};

const OnboardingContext = createContext(null);

export function OnboardingProvider({ children }) {
  const [data, setData] = useState(INITIAL_STATE);

  const updateData = (patch) => {
    setData((prev) => ({ ...prev, ...patch }));
  };

  const buildPayload = () => ({
    agent_name: data.agentName.trim(),
    persona_config: {
      role: data.agentRole.trim(),
      tone: data.tone,
      custom_instructions: data.customInstructions.trim(),
      enable_tools: data.tools,
      strict_context_only: Boolean(data.strictContextOnly),
      boundaries: {
        must_do: data.mustDo,
        must_not: data.mustNot,
      },
    },
    provider_config: {
      provider: data.provider,
      model: data.model,
      api_key: data.apiKey,
    },
  });

  return (
    <OnboardingContext.Provider value={{ data, updateData, buildPayload }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) {
    throw new Error("useOnboarding must be used inside OnboardingProvider");
  }
  return ctx;
}
