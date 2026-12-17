"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Bot, User, Wrench, ChevronLeft, ChevronRight } from "lucide-react";
import { config } from "@/lib/config";
import { useAuth } from "@/components/features/auth/authprovider";
import ChatMessage from "@/components/features/dashboard/chatmessage";

function formatTimestamp(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString();
}

export default function AgentLog() {
  const searchParams = useSearchParams();
  const selectedAgentId = searchParams.get("agent");
  const { accessToken, loading: authLoading } = useAuth();

  const [agents, setAgents] = useState([]);
  const [loadingAgents, setLoadingAgents] = useState(false);

  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit, setLimit] = useState(20);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [logsError, setLogsError] = useState("");
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    setPage(1);
  }, [selectedAgentId]);

  useEffect(() => {
    if (!accessToken) {
      setAgents([]);
      return;
    }

    let cancelled = false;

    async function fetchAgents() {
      setLoadingAgents(true);
      try {
        const res = await fetch(`${config.apiBaseUrl}/users/agents`, {
          method: "GET",
          credentials: "include",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || data.message || "Failed to load agents");
        }

        if (!cancelled) {
          setAgents(Array.isArray(data.data) ? data.data : []);
        }
      } catch {
        if (!cancelled) {
          setAgents([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingAgents(false);
        }
      }
    }

    fetchAgents();
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken || !selectedAgentId) {
      setLogs([]);
      setTotal(0);
      return;
    }

    let cancelled = false;

    async function fetchLogs() {
      setLoadingLogs(true);
      setLogsError("");
      try {
        const res = await fetch(
          `${config.apiBaseUrl}/users/agents/${selectedAgentId}/logs?page=${page}&limit=20`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || data.message || "Failed to load logs");
        }

        if (!cancelled) {
          setLogs(Array.isArray(data.logs) ? data.logs : []);
          setTotal(typeof data.total === "number" ? data.total : 0);
          setLimit(typeof data.limit === "number" ? data.limit : 20);
        }
      } catch (err) {
        if (!cancelled) {
          setLogsError(err.message || "Failed to load logs");
          setLogs([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingLogs(false);
        }
      }
    }

    fetchLogs();
    return () => {
      cancelled = true;
    };
  }, [accessToken, selectedAgentId, page]);

  useEffect(() => {
    if (!accessToken || !selectedAgentId) {
      setAnalytics(null);
      return;
    }

    let cancelled = false;

    async function fetchAnalytics() {
      try {
        const res = await fetch(
          `${config.apiBaseUrl}/users/agents/${selectedAgentId}/analytics`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );

        const data = await res.json().catch(() => ({}));
        if (!res.ok) return;

        if (!cancelled) {
          setAnalytics({
            total_queries: data.total_queries ?? 0,
            queries_today: data.queries_today ?? 0,
          });
        }
      } catch {
        if (!cancelled) {
          setAnalytics(null);
        }
      }
    }

    fetchAnalytics();
    return () => {
      cancelled = true;
    };
  }, [accessToken, selectedAgentId]);

  if (!selectedAgentId) {
    return (
      <main className="min-h-screen bg-cream px-6 py-16 text-black">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-JetBrain text-3xl tracking-tight md:text-4xl">
            Agent Log
          </h1>

          {(authLoading || loadingAgents) && (
            <p className="mt-8 font-JetBrainReg text-sm text-black/60">
              Loading agents...
            </p>
          )}

          {!authLoading && !loadingAgents && agents.length === 0 && (
            <p className="mt-8 font-JetBrainReg text-sm text-black/60">
              No agents found.
            </p>
          )}

          {!authLoading && !loadingAgents && agents.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {agents.map((agent) => {
                const isActive = agent.status === "active";
                return (
                  <Link
                    key={agent.agent_id}
                    href={`/dashboard/agent-log?agent=${agent.agent_id}`}
                    className="flex items-center gap-4 rounded-2xl border border-black/15 bg-white/70 p-4 transition-colors hover:border-black/40"
                  >
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black text-cream">
                      <Bot className="h-5 w-5" />
                      <span
                        className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-cream ${
                          isActive ? "bg-emerald-500" : "bg-black/30"
                        }`}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-JetBrain text-sm text-black">
                        {agent.agent_name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 font-JetBrainReg text-xs text-black/60">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isActive ? "bg-emerald-500" : "bg-black/30"
                          }`}
                        />
                        {isActive ? "Active" : agent.status || "Inactive"}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>
    );
  }

  const selectedAgent = agents.find((a) => a.agent_id === selectedAgentId);
  const agentName = selectedAgent?.agent_name || "Agent";
  const isActive = !selectedAgent || selectedAgent.status === "active";
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <main className="min-h-screen bg-cream px-6 py-12 text-black">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/15 pb-6">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-black text-cream">
              <Bot className="h-5 w-5" />
              <span
                className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-cream ${
                  isActive ? "bg-emerald-500" : "bg-black/30"
                }`}
              />
            </div>
            <div>
              <h1 className="font-JetBrain text-2xl leading-tight">
                {agentName}
              </h1>
              <p className="flex items-center gap-1.5 font-JetBrainReg text-xs text-black/60">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isActive ? "bg-emerald-500" : "bg-black/30"
                  }`}
                />
                {isActive ? "Active" : selectedAgent?.status || "Inactive"}
                {total > 0 && <span>· {total} logs</span>}
              </p>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || loadingLogs}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/20 text-black transition-colors hover:border-black disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-JetBrainReg text-xs text-black/70">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages || loadingLogs}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/20 text-black transition-colors hover:border-black disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Analytics */}
        {analytics && (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-black/15 bg-white/70 p-4">
              <p className="font-JetBrainReg text-xs uppercase tracking-widest text-black/50">
                Total Queries
              </p>
              <p className="mt-2 font-JetBrain text-2xl text-black">
                {analytics.total_queries}
              </p>
            </div>
            <div className="rounded-2xl border border-black/15 bg-white/70 p-4">
              <p className="font-JetBrainReg text-xs uppercase tracking-widest text-black/50">
                Queries Today
              </p>
              <p className="mt-2 font-JetBrain text-2xl text-black">
                {analytics.queries_today}
              </p>
            </div>
          </div>
        )}

        {(authLoading || loadingLogs) && (
          <p className="mt-8 font-JetBrainReg text-sm text-black/60">
            Loading logs...
          </p>
        )}

        {logsError && (
          <p className="mt-8 font-JetBrainReg text-sm text-orange" role="alert">
            {logsError}
          </p>
        )}

        {!authLoading && !loadingLogs && !logsError && logs.length === 0 && (
          <p className="mt-8 font-JetBrainReg text-sm text-black/60">
            No logs yet.
          </p>
        )}

        {!authLoading && !loadingLogs && !logsError && logs.length > 0 && (
          <div className="mt-6 space-y-4">
            {logs.map((log) => (
              <article
                key={log.id}
                className="overflow-hidden rounded-2xl border border-black/15 bg-white/70 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-3">
                  <span className="font-JetBrainReg text-xs text-black/50">
                    {formatTimestamp(log.created_at)}
                  </span>

                  {Array.isArray(log.tools_used) && log.tools_used.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {log.tools_used.map((tool, idx) => (
                        <span
                          key={`${log.id}-${tool}-${idx}`}
                          className="inline-flex items-center gap-1 rounded-full bg-black/10 px-2.5 py-0.5 font-JetBrainReg text-[11px] text-black/80"
                        >
                          <Wrench className="h-3 w-3" />
                          {tool}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* User message */}
                <div className="mt-4 flex items-start gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange text-cream">
                    <User className="h-3.5 w-3.5" />
                  </div>
                  <p className="min-w-0 flex-1 whitespace-pre-wrap break-words [overflow-wrap:anywhere] pt-0.5 font-JetBrain text-sm leading-6 text-black">
                    {log.user_message}
                  </p>
                </div>

                {/* Agent reply */}
                <div className="mt-4 flex items-start gap-3 border-t border-black/10 pt-4">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-cream">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <ChatMessage text={log.agent_reply} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
