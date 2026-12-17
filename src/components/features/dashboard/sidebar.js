"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  Bot,
  Wrench,
  PlusCircle,
  BookMarked,
  ScrollText,
  Settings,
  HelpCircle,
} from "lucide-react";
import { config } from "@/lib/config";
import { useAuth } from "@/components/features/auth/authprovider";

export default function DashboardSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { accessToken, loading: authLoading } = useAuth();

  const [agents, setAgents] = useState([]);
  const [loadingAgents, setLoadingAgents] = useState(false);

  const isDashboard = pathname === "/dashboard";
  const isChat = pathname === "/dashboard/chat";
  const isTools = pathname === "/dashboard/tools";
  const isCreateAgent = pathname === "/dashboard/create-agent";
  const isKnowledgeBase = pathname === "/dashboard/knowledge-base";
  const isAgentLog = pathname === "/dashboard/agent-log";
  const isSettings = pathname === "/dashboard/settings";
  const isHelp = pathname === "/dashboard/help";
  const activeAgent = searchParams.get("agent");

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

  return (
    <aside
      data-lenis-prevent
      className="flex h-screen w-60 shrink-0 flex-col overflow-y-auto border-r border-black/15 bg-cream px-4 py-6 text-black"
    >
      <div className="px-3 pb-6">
        <Link
          href="/dashboard"
          className="font-JetBrain text-sm uppercase tracking-widest text-black transition-colors hover:text-orange"
        >
          Test Sidebar
        </Link>
      </div>

      <nav aria-label="Dashboard navigation" className="flex flex-col gap-1">
        <Link
          href="/dashboard"
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-JetBrainReg text-sm transition-colors ${
            isDashboard
              ? "bg-black text-cream"
              : "text-black/80 hover:bg-black/5 hover:text-black"
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Dashboard</span>
        </Link>

        <Link
          href="/dashboard/chat"
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-JetBrainReg text-sm transition-colors ${
            isChat && !activeAgent
              ? "bg-black text-cream"
              : "text-black/80 hover:bg-black/5 hover:text-black"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          <span>Chat</span>
        </Link>

        <div className="ml-4 mt-1 flex flex-col gap-1 border-l border-black/15 pl-3">
          {(authLoading || loadingAgents) && (
            <span className="px-2.5 py-1.5 font-JetBrainReg text-xs text-black/40">
              Loading...
            </span>
          )}
          {!authLoading && !loadingAgents && agents.length === 0 && (
            <span className="px-2.5 py-1.5 font-JetBrainReg text-xs text-black/40">
              No agents
            </span>
          )}
          {agents.map((agent) => {
            const isSelected = isChat && activeAgent === agent.agent_id;
            const isActive = agent.status === "active";
            return (
              <Link
                key={agent.agent_id}
                href={`/dashboard/chat?agent=${agent.agent_id}`}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-JetBrainReg text-xs transition-colors ${
                  isSelected
                    ? "bg-black text-cream"
                    : "text-black/70 hover:bg-black/5 hover:text-black"
                }`}
              >
                <Bot className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{agent.agent_name}</span>
                <span
                  className={`ml-auto h-1.5 w-1.5 shrink-0 rounded-full ${
                    isActive ? "bg-emerald-500" : "bg-black/30"
                  }`}
                />
              </Link>
            );
          })}
        </div>

        <Link
          href="/dashboard/tools"
          className={`mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 font-JetBrainReg text-sm transition-colors ${
            isTools
              ? "bg-black text-cream"
              : "text-black/80 hover:bg-black/5 hover:text-black"
          }`}
        >
          <Wrench className="h-4 w-4" />
          <span>Tools</span>
        </Link>

        <Link
          href="/dashboard/create-agent"
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-JetBrainReg text-sm transition-colors ${
            isCreateAgent
              ? "bg-black text-cream"
              : "text-black/80 hover:bg-black/5 hover:text-black"
          }`}
        >
          <PlusCircle className="h-4 w-4" />
          <span>Create Agent</span>
        </Link>

        <Link
          href="/dashboard/knowledge-base"
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-JetBrainReg text-sm transition-colors ${
            isKnowledgeBase && !activeAgent
              ? "bg-black text-cream"
              : "text-black/80 hover:bg-black/5 hover:text-black"
          }`}
        >
          <BookMarked className="h-4 w-4" />
          <span>Knowledge Base</span>
        </Link>

        <div className="ml-4 mt-1 flex flex-col gap-1 border-l border-black/15 pl-3">
          {(authLoading || loadingAgents) && (
            <span className="px-2.5 py-1.5 font-JetBrainReg text-xs text-black/40">
              Loading...
            </span>
          )}
          {!authLoading && !loadingAgents && agents.length === 0 && (
            <span className="px-2.5 py-1.5 font-JetBrainReg text-xs text-black/40">
              No agents
            </span>
          )}
          {agents.map((agent) => {
            const isSelected =
              isKnowledgeBase && activeAgent === agent.agent_id;
            const isActive = agent.status === "active";
            return (
              <Link
                key={agent.agent_id}
                href={`/dashboard/knowledge-base?agent=${agent.agent_id}`}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-JetBrainReg text-xs transition-colors ${
                  isSelected
                    ? "bg-black text-cream"
                    : "text-black/70 hover:bg-black/5 hover:text-black"
                }`}
              >
                <Bot className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{agent.agent_name}</span>
                <span
                  className={`ml-auto h-1.5 w-1.5 shrink-0 rounded-full ${
                    isActive ? "bg-emerald-500" : "bg-black/30"
                  }`}
                />
              </Link>
            );
          })}
        </div>

        <Link
          href="/dashboard/agent-log"
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-JetBrainReg text-sm transition-colors ${
            isAgentLog && !activeAgent
              ? "bg-black text-cream"
              : "text-black/80 hover:bg-black/5 hover:text-black"
          }`}
        >
          <ScrollText className="h-4 w-4" />
          <span>Agent Log</span>
        </Link>

        <div className="ml-4 mt-1 flex flex-col gap-1 border-l border-black/15 pl-3">
          {(authLoading || loadingAgents) && (
            <span className="px-2.5 py-1.5 font-JetBrainReg text-xs text-black/40">
              Loading...
            </span>
          )}
          {!authLoading && !loadingAgents && agents.length === 0 && (
            <span className="px-2.5 py-1.5 font-JetBrainReg text-xs text-black/40">
              No agents
            </span>
          )}
          {agents.map((agent) => {
            const isSelected = isAgentLog && activeAgent === agent.agent_id;
            const isActive = agent.status === "active";
            return (
              <Link
                key={agent.agent_id}
                href={`/dashboard/agent-log?agent=${agent.agent_id}`}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 font-JetBrainReg text-xs transition-colors ${
                  isSelected
                    ? "bg-black text-cream"
                    : "text-black/70 hover:bg-black/5 hover:text-black"
                }`}
              >
                <Bot className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{agent.agent_name}</span>
                <span
                  className={`ml-auto h-1.5 w-1.5 shrink-0 rounded-full ${
                    isActive ? "bg-emerald-500" : "bg-black/30"
                  }`}
                />
              </Link>
            );
          })}
        </div>

        <Link
          href="/dashboard/settings"
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-JetBrainReg text-sm transition-colors ${
            isSettings
              ? "bg-black text-cream"
              : "text-black/80 hover:bg-black/5 hover:text-black"
          }`}
        >
          <Settings className="h-4 w-4" />
          <span>Settings</span>
        </Link>

        <Link
          href="/dashboard/help"
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-JetBrainReg text-sm transition-colors ${
            isHelp
              ? "bg-black text-cream"
              : "text-black/80 hover:bg-black/5 hover:text-black"
          }`}
        >
          <HelpCircle className="h-4 w-4" />
          <span>Help</span>
        </Link>
      </nav>
    </aside>
  );
}
