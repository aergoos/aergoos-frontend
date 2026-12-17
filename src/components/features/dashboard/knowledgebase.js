"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Bot, FileText, Plus, Upload } from "lucide-react";
import { config } from "@/lib/config";
import { useAuth } from "@/components/features/auth/authprovider";

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTimestamp(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString();
}

export default function KnowledgeBase() {
  const searchParams = useSearchParams();
  const selectedAgentId = searchParams.get("agent");
  const { accessToken, loading: authLoading } = useAuth();
  const fileInputRef = useRef(null);

  const [agents, setAgents] = useState([]);
  const [loadingAgents, setLoadingAgents] = useState(false);

  const [files, setFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [filesError, setFilesError] = useState("");

  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    setErrorMessage("");
    setSuccessMessage("");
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

  const fetchFiles = useCallback(async () => {
    if (!accessToken || !selectedAgentId) {
      setFiles([]);
      return;
    }

    setLoadingFiles(true);
    setFilesError("");

    try {
      const res = await fetch(
        `${config.apiBaseUrl}/users/files/${selectedAgentId}`,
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
        throw new Error(data.error || data.message || "Failed to load files");
      }

      setFiles(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
      setFilesError(err.message || "Failed to load files");
      setFiles([]);
    } finally {
      setLoadingFiles(false);
    }
  }, [accessToken, selectedAgentId]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const handleAddClick = () => {
    setErrorMessage("");
    setSuccessMessage("");
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !selectedAgentId) return;

    if (!accessToken) {
      setErrorMessage("No active access token. Please sign in again.");
      return;
    }

    setIsUploading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("agent_id", selectedAgentId);

      const res = await fetch(`${config.apiBaseUrl}/users/files`, {
        method: "POST",
        credentials: "include",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: formData,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || data.message || "Failed to upload file");
      }

      setSuccessMessage(data.message || `Uploaded "${file.name}"`);
      await fetchFiles();
    } catch (err) {
      setErrorMessage(err.message || "Failed to upload file");
    } finally {
      setIsUploading(false);
    }
  };

  if (!selectedAgentId) {
    return (
      <main className="min-h-screen bg-cream px-6 py-16 text-black">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-JetBrain text-3xl tracking-tight md:text-4xl">
            Knowledge Base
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
                    href={`/dashboard/knowledge-base?agent=${agent.agent_id}`}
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
    <main className="min-h-screen bg-cream px-6 py-12 text-black">
      <div className="mx-auto max-w-3xl">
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
              </p>
            </div>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleAddClick}
              disabled={isUploading}
              className="inline-flex items-center gap-2 rounded-full bg-black px-5 py-2.5 font-JetBrain text-xs text-cream transition-colors hover:bg-orange disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <Upload className="h-4 w-4 animate-pulse" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  <span>Add File</span>
                </>
              )}
            </button>
          </div>
        </div>

        {errorMessage && (
          <p className="mt-6 font-JetBrainReg text-sm text-orange" role="alert">
            {errorMessage}
          </p>
        )}

        {successMessage && (
          <p className="mt-6 font-JetBrainReg text-sm text-emerald-700">
            {successMessage}
          </p>
        )}

        {(authLoading || loadingFiles) && (
          <p className="mt-8 font-JetBrainReg text-sm text-black/60">
            Loading files...
          </p>
        )}

        {filesError && (
          <p className="mt-8 font-JetBrainReg text-sm text-orange" role="alert">
            {filesError}
          </p>
        )}

        {!authLoading && !loadingFiles && !filesError && (
          <div className="mt-8 space-y-3">
            {files.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-black/20 bg-white/40 p-10 text-center">
                <p className="font-JetBrainReg text-sm text-black/60">
                  No files uploaded yet. Click <strong>Add File</strong> to
                  upload a document for {agentName}.
                </p>
              </div>
            ) : (
              files.map((file) => {
                const isCompleted = file.rag_status === "completed";
                return (
                  <div
                    key={file.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/15 bg-white/70 p-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-black text-cream">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-JetBrain text-sm text-black">
                          {file.original_name}
                        </p>
                        <p className="mt-0.5 font-JetBrainReg text-xs text-black/50">
                          {file.file_format
                            ? file.file_format.toUpperCase()
                            : ""}
                          {file.file_size
                            ? ` · ${formatFileSize(file.file_size)}`
                            : ""}
                          {file.version ? ` · v${file.version}` : ""}
                          {file.created_at
                            ? ` · ${formatTimestamp(file.created_at)}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    {file.rag_status && (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-JetBrainReg text-[11px] capitalize ${
                          isCompleted
                            ? "bg-emerald-500/15 text-emerald-800"
                            : "bg-black/10 text-black/70"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isCompleted ? "bg-emerald-500" : "bg-black/40"
                          }`}
                        />
                        {file.rag_status}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </main>
  );
}
