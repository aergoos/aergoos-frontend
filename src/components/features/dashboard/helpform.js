"use client";

import { useState } from "react";
import { config } from "@/lib/config";
import { useAuth } from "@/components/features/auth/authprovider";

const HELP_TYPES = [
  { value: "report", label: "Report" },
  { value: "bug", label: "Bug" },
  { value: "feedback", label: "Feedback" },
  { value: "question", label: "Question" },
];

export default function HelpForm() {
  const { accessToken } = useAuth();

  const [helpType, setHelpType] = useState("report");
  const [helpDescription, setHelpDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submittedResult, setSubmittedResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSubmittedResult(null);

    if (!accessToken) {
      setErrorMessage("No active access token. Please sign in again.");
      return;
    }

    const trimmed = helpDescription.trim();
    if (!trimmed) return;

    setIsSubmitting(true);

    try {
      const res = await fetch(`${config.apiBaseUrl}/users/help`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          help_type: helpType,
          help_description: trimmed,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || data.message || "Failed to submit help request");
      }

      setSubmittedResult({
        message: data.message || "Help created successfully",
        id: data.data?.id,
      });
      setHelpDescription("");
    } catch (err) {
      setErrorMessage(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-cream px-6 py-16 text-black">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-JetBrain text-3xl tracking-tight md:text-4xl">
          Submit your problem
        </h1>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-5 rounded-2xl border border-black/15 bg-white/70 p-6"
        >
          <div>
            <label className="block font-JetBrain text-xs text-black/80">
              Type
            </label>
            <select
              value={helpType}
              onChange={(e) => setHelpType(e.target.value)}
              disabled={isSubmitting}
              className="mt-1.5 w-full rounded-xl border border-black/20 bg-cream/60 px-3.5 py-2.5 font-JetBrainReg text-sm text-black focus:border-black focus:outline-none disabled:opacity-50"
            >
              {HELP_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-JetBrain text-xs text-black/80">
              Description
            </label>
            <textarea
              rows={5}
              required
              value={helpDescription}
              onChange={(e) => setHelpDescription(e.target.value)}
              disabled={isSubmitting}
              placeholder="Describe the problem you are facing..."
              className="mt-1.5 w-full rounded-xl border border-black/20 bg-cream/60 px-3.5 py-2.5 font-JetBrainReg text-sm leading-6 text-black placeholder:text-black/35 focus:border-black focus:outline-none disabled:opacity-50"
            />
          </div>

          {errorMessage && (
            <p className="font-JetBrainReg text-sm text-orange" role="alert">
              {errorMessage}
            </p>
          )}

          {submittedResult && (
            <div className="rounded-xl border border-emerald-600/30 bg-emerald-500/10 p-4">
              <p className="font-JetBrainReg text-sm text-black">
                {submittedResult.message}
              </p>
              {submittedResult.id && (
                <p className="mt-1 font-JetBrainReg text-xs text-black/60">
                  Reference ID: {submittedResult.id}
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !helpDescription.trim()}
            className="inline-flex rounded-full bg-black px-6 py-3 font-JetBrain text-sm text-cream transition-colors hover:bg-orange disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>
    </main>
  );
}
