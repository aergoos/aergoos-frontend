"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Bot, User, Send } from "lucide-react";
import { config } from "@/lib/config";
import { useAuth } from "@/components/features/auth/authprovider";
import ChatMessage from "@/components/features/dashboard/chatmessage";

export default function Chat() {
  const searchParams = useSearchParams();
  const selectedAgentId = searchParams.get("agent");
  const { accessToken, loading: authLoading } = useAuth();

  const [agents, setAgents] = useState([]);
  const [loadingAgents, setLoadingAgents] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const endRef = useRef(null);
  const textareaRef = useRef(null);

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
    setMessages([]);
    setInput("");
  }, [selectedAgentId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || !selectedAgentId || isSending) return;

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), role: "user", text: trimmed },
    ]);
    setInput("");
    setIsSending(true);

    try {
      const headers = {
        "Content-Type": "application/json",
      };
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
      }

      const res = await fetch(
        `${config.apiBaseUrl}/agents/${selectedAgentId}/chat`,
        {
          method: "POST",
          credentials: "include",
          headers,
          body: JSON.stringify({ message: trimmed }),
        },
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.error || data.message || "Failed to send message",
        );
      }

      const replyText =
        data.data?.response ||
        data.data?.reply ||
        data.data?.message ||
        data.response ||
        data.reply ||
        data.message ||
        (typeof data.data === "string" ? data.data : JSON.stringify(data));

      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "agent", text: replyText },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "agent",
          text: err.message || "Something went wrong. Please try again.",
          isError: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  // No agent selected: show all agents
  if (!selectedAgentId) {
    return (
      <main className="min-h-screen bg-cream px-6 py-16 text-black">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-JetBrain text-3xl tracking-tight md:text-4xl">
            Agents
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
                    href={`/dashboard/chat?agent=${agent.agent_id}`}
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

  return (
    <main className="flex h-screen flex-col overflow-hidden bg-cream text-black">
      {/* Header with agent icon and active status */}
      <header className="flex items-center gap-3 border-b border-black/15 px-6 py-4">
        <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-black text-cream">
          <Bot className="h-4 w-4" />
          <span
            aria-label={isActive ? "Active" : "Inactive"}
            className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-cream ${
              isActive ? "bg-emerald-500" : "bg-black/30"
            }`}
          />
        </div>
        <div>
          <h1 className="font-JetBrain text-sm leading-tight">{agentName}</h1>
          <p className="flex items-center gap-1.5 font-JetBrainReg text-xs text-black/60">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isActive ? "bg-emerald-500" : "bg-black/30"
              }`}
            />
            {isActive ? "Active" : selectedAgent?.status || "Inactive"}
          </p>
        </div>
      </header>

      {/* Messages */}
      <div
        data-lenis-prevent
        className="min-h-0 flex-1 overflow-y-auto px-6 py-6"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  isUser ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    isUser ? "bg-orange text-cream" : "bg-black text-cream"
                  }`}
                >
                  {isUser ? (
                    <User className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}
                </div>

                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                    isUser
                      ? "whitespace-pre-wrap break-words bg-black font-JetBrainReg text-sm leading-6 text-cream"
                      : msg.isError
                        ? "whitespace-pre-wrap break-words border border-orange/40 bg-white/70 font-JetBrainReg text-sm leading-6 text-orange"
                        : "border border-black/15 bg-white/70 text-black"
                  }`}
                >
                  {isUser || msg.isError ? (
                    msg.text
                  ) : (
                    <ChatMessage text={msg.text} />
                  )}
                </div>
              </div>
            );
          })}
          {isSending && (
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black text-cream">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl border border-black/15 bg-white/70 px-4 py-2.5 font-JetBrainReg text-sm text-black/50">
                Thinking...
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      {/* Message box */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-black/15 px-6 py-4"
      >
        <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-2xl border border-black/20 bg-white/70 px-3 py-2 focus-within:border-black">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSending}
            placeholder="Type a message..."
            data-lenis-prevent
            className="max-h-40 flex-1 resize-none overflow-y-auto bg-transparent px-2 py-1.5 font-JetBrainReg text-sm leading-5 text-black placeholder:text-black/40 focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            aria-label="Send message"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black text-cream transition-colors hover:bg-orange disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </main>
  );
}
