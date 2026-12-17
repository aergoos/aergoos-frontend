"use client";

import { useEffect, useState } from "react";
import {
  Calculator,
  Search,
  Newspaper,
  Play,
  GraduationCap,
  Clock,
  Globe2,
  CalendarClock,
  Coins,
  Code2,
  Link2,
  Activity,
  BookOpen,
  FileText,
  BookMarked,
  ArrowLeftRight,
  MessageCircle,
  Wrench,
} from "lucide-react";
import { config } from "@/lib/config";
import { useAuth } from "@/components/features/auth/authprovider";

const TOOL_STYLES = {
  calculator: { icon: Calculator, bg: "bg-black text-cream" },
  web_search: { icon: Search, bg: "bg-orange text-cream" },
  news_search: { icon: Newspaper, bg: "bg-navy text-cream" },
  youtube_transcript: { icon: Play, bg: "bg-orange text-cream" },
  academic_paper_search: { icon: GraduationCap, bg: "bg-olive text-cream" },
  get_current_datetime: { icon: Clock, bg: "bg-black text-cream" },
  convert_timezone: { icon: Globe2, bg: "bg-blue text-black" },
  date_difference: { icon: CalendarClock, bg: "bg-navy text-cream" },
  currency_converter: { icon: Coins, bg: "bg-hotorange text-black" },
  scrape_structured_data: { icon: Code2, bg: "bg-black text-cream" },
  extract_links: { icon: Link2, bg: "bg-olive text-cream" },
  check_website_status: { icon: Activity, bg: "bg-emerald-600 text-cream" },
  wikipedia_search: { icon: BookOpen, bg: "bg-black text-cream" },
  fetch_webpage: { icon: FileText, bg: "bg-blue text-black" },
  knowledge_base: { icon: BookMarked, bg: "bg-navy text-cream" },
  unit_converter: { icon: ArrowLeftRight, bg: "bg-hotorange text-black" },
  reddit_search: { icon: MessageCircle, bg: "bg-orange text-cream" },
};

function formatToolName(name) {
  return name
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function ToolsList() {
  const { accessToken, loading: authLoading } = useAuth();
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [agents, setAgents] = useState([]);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [selectedTools, setSelectedTools] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchTools() {
      setLoading(true);
      setError("");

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

        if (!res.ok) {
          throw new Error(data.error || data.message || "Failed to load tools");
        }

        if (!cancelled) {
          setTools(Array.isArray(data.tools) ? data.tools : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load tools");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchTools();
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken) {
      setAgents([]);
      return;
    }

    let cancelled = false;

    async function fetchAgents() {
      try {
        const res = await fetch(`${config.apiBaseUrl}/users/agents`, {
          method: "GET",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return;

        const list = Array.isArray(data.data) ? data.data : [];
        if (!cancelled) {
          setAgents(list);
          if (list.length > 0) {
            setSelectedAgentId((prev) => prev || list[0].agent_id);
          }
        }
      } catch {
        if (!cancelled) {
          setAgents([]);
        }
      }
    }

    fetchAgents();
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  useEffect(() => {
    const currentAgent = agents.find((a) => a.agent_id === selectedAgentId);
    setSelectedTools(
      Array.isArray(currentAgent?.tools) ? currentAgent.tools : [],
    );
  }, [selectedAgentId, agents]);

  const toggleTool = (toolId) => {
    setSaveMessage("");
    setSaveError("");
    setSelectedTools((prev) =>
      prev.includes(toolId)
        ? prev.filter((id) => id !== toolId)
        : [...prev, toolId],
    );
  };

  const handleSaveTools = async (e) => {
    e.preventDefault();
    setSaveMessage("");
    setSaveError("");

    if (!accessToken) {
      setSaveError("No active access token. Please sign in again.");
      return;
    }

    if (!selectedAgentId) {
      setSaveError("Please select an agent first.");
      return;
    }

    setIsSaving(true);

    try {
      const res = await fetch(
        `${config.apiBaseUrl}/users/agents/${selectedAgentId}/tools`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ tools: selectedTools }),
        },
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.error || data.message || "Failed to assign tools",
        );
      }

      setAgents((prev) =>
        prev.map((a) =>
          a.agent_id === selectedAgentId
            ? { ...a, tools: [...selectedTools] }
            : a,
        ),
      );
      setSaveMessage(data.message || "Tools assigned successfully.");
    } catch (err) {
      setSaveError(err.message || "Failed to assign tools");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-cream px-6 py-16 text-black">
      <div className="mx-auto max-w-3xl space-y-10">
        <h1 className="font-JetBrain text-3xl tracking-tight md:text-4xl">
          Tools
        </h1>

        {/* Section 1: Assign Tools */}
        <section className="rounded-2xl border border-black/15 bg-white/70 p-6">
          <h2 className="font-JetBrain text-lg text-black">Assign Tools</h2>

          <form onSubmit={handleSaveTools} className="mt-5 space-y-5">
            <div>
              <label className="block font-JetBrain text-xs text-black/80">
                Agent
              </label>
              <select
                value={selectedAgentId}
                onChange={(e) => {
                  setSelectedAgentId(e.target.value);
                  setSaveMessage("");
                  setSaveError("");
                }}
                disabled={authLoading || agents.length === 0 || isSaving}
                className="mt-1.5 w-full rounded-xl border border-black/20 bg-cream/60 px-3.5 py-2.5 font-JetBrainReg text-sm text-black focus:border-black focus:outline-none disabled:opacity-50"
              >
                {agents.length === 0 ? (
                  <option value="">No agents</option>
                ) : (
                  agents.map((agent) => (
                    <option key={agent.agent_id} value={agent.agent_id}>
                      {agent.agent_name}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block font-JetBrain text-xs text-black/80">
                Select Tools ({selectedTools.length})
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {tools.map((tool) => {
                  const isSelected = selectedTools.includes(tool.id);
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => toggleTool(tool.id)}
                      className={`rounded-full border px-3.5 py-1.5 font-JetBrainReg text-xs transition-colors ${
                        isSelected
                          ? "border-black bg-black text-cream"
                          : "border-black/20 bg-cream/60 text-black/80 hover:border-black"
                      }`}
                    >
                      {formatToolName(tool.name)}
                    </button>
                  );
                })}
              </div>
            </div>

            {saveError && (
              <p className="font-JetBrainReg text-sm text-orange" role="alert">
                {saveError}
              </p>
            )}

            {saveMessage && (
              <p className="font-JetBrainReg text-sm text-emerald-700">
                {saveMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSaving || !selectedAgentId}
              className="inline-flex rounded-full bg-black px-6 py-2.5 font-JetBrain text-xs text-cream transition-colors hover:bg-orange disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Assign Tools"}
            </button>
          </form>
        </section>

        {/* Section 2: Available Tools */}
        <section>
          <h2 className="font-JetBrain text-lg text-black">Available Tools</h2>

          {loading && (
            <p className="mt-6 font-JetBrainReg text-sm text-black/60">
              Loading tools...
            </p>
          )}

          {error && (
            <p className="mt-6 font-JetBrainReg text-sm text-orange" role="alert">
              {error}
            </p>
          )}

          {!loading && !error && (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {tools.map((tool) => {
                const style = TOOL_STYLES[tool.id] || {
                  icon: Wrench,
                  bg: "bg-black text-cream",
                };
                const Icon = style.icon;

                return (
                  <div
                    key={tool.id}
                    title={tool.description}
                    className="flex items-center gap-4 rounded-2xl border border-black/15 bg-white/70 p-4 transition-colors hover:border-black/40"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm ${style.bg}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="font-JetBrain text-sm text-black">
                      {formatToolName(tool.name)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
