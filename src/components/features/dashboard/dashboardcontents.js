"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/features/auth/authprovider";
import { config } from "@/lib/config";

export default function DashboardContents() {
  const router = useRouter();
  const { accessToken, setAccessToken, setUserEmail } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogout = async () => {
    if (!accessToken) {
      setErrorMessage("No active access token. Please sign in again.");
      return;
    }

    setIsLoggingOut(true);
    setErrorMessage("");

    try {
      const res = await fetch(`${config.apiBaseUrl}/users/auth/logout`, {
        method: "POST",
        credentials: "include",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || data.message || "Logout failed");
      }

      setAccessToken(null);
      setUserEmail(null);
      router.replace("/signin");
    } catch (err) {
      setErrorMessage(err.message || "Logout failed. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <main className="min-h-screen bg-cream px-6 py-20 text-black">
      <div className="mx-auto max-w-3xl">
        <p className="font-JetBrainReg text-xs uppercase tracking-widest text-orange">
          Authentication test
        </p>
        <h1 className="mt-3 font-JetBrain text-4xl tracking-tight md:text-5xl">
          Test Dashboard
        </h1>
        <p className="mt-4 max-w-2xl font-JetBrainReg text-sm leading-7 text-black/70">
          The sign-in API returned success and redirected you here.
        </p>

        <section
          aria-label="Dashboard test status"
          className="mt-10 rounded-2xl border border-black/15 bg-white/50 p-6"
        >
          <h2 className="font-JetBrain text-lg">Sign-in redirect passed</h2>
          <p className="mt-2 font-JetBrainReg text-sm leading-6 text-black/70">
            This test page is public. Reaching it confirms the redirect, but
            does not verify that an authenticated session was saved or can be
            used for protected API requests.
          </p>
        </section>

        {errorMessage && (
          <p className="mt-6 font-JetBrainReg text-sm text-orange" role="alert">
            {errorMessage}
          </p>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="inline-flex rounded-full bg-black px-6 py-3 font-JetBrain text-sm text-cream transition-colors hover:bg-orange disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoggingOut ? "Logging out..." : "Log out"}
          </button>
          <Link
            href="/signin"
            className="inline-flex rounded-full border border-black/20 px-6 py-3 font-JetBrain text-sm text-black transition-colors hover:border-orange hover:text-orange"
          >
            Return to sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
