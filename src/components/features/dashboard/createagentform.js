"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { config } from "@/lib/config";
import { useAuth } from "@/components/features/auth/authprovider";

function formatToolName(name) {
  return name
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function splitLines(text) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export default function CreateAgentForm() {
  const { accessToken } = useAuth();

  const [availableTools, setAvailableTools] = useState([]);
  const [loadingTools, setLoadingTools] = useState(true);

  const [agentName, setAgentName] = useState("");
  const [role, setRole] = useState("");
  const [tone, setTone] = useState("");
  const [customInstructions, setCustomInstructions] = useState("");
  const [enabledTools, setEnabledTools] = useState([]);
  const [strictContextOnly, setStrictContextOnly] = useState(false);
  const [mustDoText, setMustDoText] = useState("");
  const [mustNotText, setMustNotText] = useState("");

  const [provider, setProvider] = useState("gemini");
  const [model, setModel] = useState("gemini-3.5-flash-lite");
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [createdAgent, setCreatedAgent] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchTools() {
      setLoadingTools(true);
      try {
        const headers = {};
        if (accessToken) {
          headers.Authorization = `Bearer ${accessToken}`;
        }

        const res = await fetch(`${config.apiBaseUrl}/tools`, {
          method: "GET",
          credentials: "include",
          headers,
        });
        const data = await res.json().catch(() => ({}));
        if (!cancelled && res.ok && Array.isArray(data.tools)) {
          setAvailableTools(data.tools);
        }
      } catch {
        // Ignore tool fetch errors; form still works without tools
      } finally {
        if (!cancelled) {
          setLoadingTools(false);
        }
      }
    }

    fetchTools();
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  const toggleTool = (toolId) => {
    setEnabledTools((prev) =>
      prev.includes(toolId)
        ? prev.filter((id) => id !== toolId)
        : [...prev, toolId],
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setCreatedAgent(null);

    if (!accessToken) {
      setErrorMessage("No active access token. Please sign in again.");
      return;
    }

    setIsSubmitting(true);

    const payload = {
      agent_name: agentName.trim(),
      persona_config: {
        role: role.trim(),
        tone: tone.trim(),
        custom_instructions: customInstructions.trim(),
        enable_tools: enabledTools,
        strict_context_only: strictContextOnly,
        boundaries: {
          must_do: splitLines(mustDoText),
          must_not: splitLines(mustNotText),
        },
      },
      provider_config: {
        provider: provider.trim(),
        model: model.trim(),
        api_key: apiKey.trim(),
      },
    };

    try {
      const res = await fetch(`${config.apiBaseUrl}/users/agent`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || data.message || "Failed to create agent");
      }

      setCreatedAgent({
        agent_id: data.agent_id,
        message: data.message || "Agent created successfully",
      });
    } catch (err) {
      setErrorMessage(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-cream px-6 py-16 text-black">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-JetBrain text-3xl tracking-tight md:text-4xl">
          Create Agent
        </h1>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {/* Basic Info */}
          <section className="space-y-4 rounded-2xl border border-black/15 bg-white/70 p-6">
            <h2 className="font-JetBrain text-sm uppercase tracking-widest text-black/60">
              Persona
            </h2>

            <div>
              <label className="block font-JetBrain text-xs text-black/80">
                Agent Name
              </label>
              <input
                type="text"
                required
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                placeholder="Exercise Assistant"
                className="mt-1.5 w-full rounded-xl border border-black/20 bg-cream/60 px-3.5 py-2.5 font-JetBrainReg text-sm text-black placeholder:text-black/35 focus:border-black focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-JetBrain text-xs text-black/80">
                  Role
                </label>
                <input
                  type="text"
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Personal Fitness & Exercise Coach"
                  className="mt-1.5 w-full rounded-xl border border-black/20 bg-cream/60 px-3.5 py-2.5 font-JetBrainReg text-sm text-black placeholder:text-black/35 focus:border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-JetBrain text-xs text-black/80">
                  Tone
                </label>
                <input
                  type="text"
                  required
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  placeholder="Motivational, knowledgeable, practical"
                  className="mt-1.5 w-full rounded-xl border border-black/20 bg-cream/60 px-3.5 py-2.5 font-JetBrainReg text-sm text-black placeholder:text-black/35 focus:border-black focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-JetBrain text-xs text-black/80">
                Custom Instructions
              </label>
              <textarea
                rows={4}
                required
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                placeholder="Describe how the agent should behave..."
                className="mt-1.5 w-full rounded-xl border border-black/20 bg-cream/60 px-3.5 py-2.5 font-JetBrainReg text-sm leading-6 text-black placeholder:text-black/35 focus:border-black focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 pt-1">
              <input
                type="checkbox"
                checked={strictContextOnly}
                onChange={(e) => setStrictContextOnly(e.target.checked)}
                className="h-4 w-4 accent-black"
              />
              <span className="font-JetBrainReg text-sm text-black/80">
                Strict context only
              </span>
            </label>
          </section>

          {/* Tools */}
          <section className="space-y-4 rounded-2xl border border-black/15 bg-white/70 p-6">
            <h2 className="font-JetBrain text-sm uppercase tracking-widest text-black/60">
              Enable Tools
            </h2>

            {loadingTools ? (
              <p className="font-JetBrainReg text-xs text-black/50">
                Loading tools...
              </p>
            ) : availableTools.length === 0 ? (
              <p className="font-JetBrainReg text-xs text-black/50">
                No tools available.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {availableTools.map((tool) => {
                  const selected = enabledTools.includes(tool.id);
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => toggleTool(tool.id)}
                      className={`rounded-full border px-3.5 py-1.5 font-JetBrainReg text-xs transition-colors ${
                        selected
                          ? "border-black bg-black text-cream"
                          : "border-black/20 bg-cream/60 text-black/80 hover:border-black"
                      }`}
                    >
                      {formatToolName(tool.name)}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Boundaries */}
          <section className="space-y-4 rounded-2xl border border-black/15 bg-white/70 p-6">
            <h2 className="font-JetBrain text-sm uppercase tracking-widest text-black/60">
              Boundaries
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-JetBrain text-xs text-black/80">
                  Must Do (one per line)
                </label>
                <textarea
                  rows={5}
                  value={mustDoText}
                  onChange={(e) => setMustDoText(e.target.value)}
                  placeholder="Understand user goals&#10;Provide structured plans"
                  className="mt-1.5 w-full rounded-xl border border-black/20 bg-cream/60 px-3.5 py-2.5 font-JetBrainReg text-sm leading-6 text-black placeholder:text-black/35 focus:border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-JetBrain text-xs text-black/80">
                  Must Not (one per line)
                </label>
                <textarea
                  rows={5}
                  value={mustNotText}
                  onChange={(e) => setMustNotText(e.target.value)}
                  placeholder="Guarantee specific results&#10;Invent statistics"
                  className="mt-1.5 w-full rounded-xl border border-black/20 bg-cream/60 px-3.5 py-2.5 font-JetBrainReg text-sm leading-6 text-black placeholder:text-black/35 focus:border-black focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Provider Config */}
          <section className="space-y-4 rounded-2xl border border-black/15 bg-white/70 p-6">
            <h2 className="font-JetBrain text-sm uppercase tracking-widest text-black/60">
              Provider Config
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-JetBrain text-xs text-black/80">
                  Provider
                </label>
                <input
                  type="text"
                  required
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  placeholder="gemini"
                  className="mt-1.5 w-full rounded-xl border border-black/20 bg-cream/60 px-3.5 py-2.5 font-JetBrainReg text-sm text-black placeholder:text-black/35 focus:border-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-JetBrain text-xs text-black/80">
                  Model
                </label>
                <input
                  type="text"
                  required
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="gemini-3.5-flash-lite"
                  className="mt-1.5 w-full rounded-xl border border-black/20 bg-cream/60 px-3.5 py-2.5 font-JetBrainReg text-sm text-black placeholder:text-black/35 focus:border-black focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-JetBrain text-xs text-black/80">
                API Key
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showApiKey ? "text" : "password"}
                  required
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter provider API key"
                  className="w-full rounded-xl border border-black/20 bg-cream/60 px-3.5 py-2.5 pr-10 font-JetBrainReg text-sm text-black placeholder:text-black/35 focus:border-black focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey((prev) => !prev)}
                  aria-label={showApiKey ? "Hide API key" : "Show API key"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-black/50 hover:text-black"
                >
                  {showApiKey ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </section>

          {errorMessage && (
            <p className="font-JetBrainReg text-sm text-orange" role="alert">
              {errorMessage}
            </p>
          )}

          {createdAgent && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-600/30 bg-emerald-500/10 p-4">
              <p className="font-JetBrainReg text-sm text-black">
                {createdAgent.message}
              </p>
              {createdAgent.agent_id && (
                <Link
                  href={`/dashboard/chat?agent=${createdAgent.agent_id}`}
                  className="rounded-full bg-black px-4 py-2 font-JetBrain text-xs text-cream transition-colors hover:bg-orange"
                >
                  Open in Chat
                </Link>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex rounded-full bg-black px-6 py-3 font-JetBrain text-sm text-cream transition-colors hover:bg-orange disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Creating..." : "Create Agent"}
          </button>
        </form>
      </div>
    </main>
  );
}
