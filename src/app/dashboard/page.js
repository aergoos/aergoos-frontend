import Link from "next/link";

export const metadata = {
  title: "Test Dashboard - Aergoos",
  description: "Temporary dashboard for testing the sign-in flow.",
};

export default function DashboardPage() {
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

        <Link
          href="/signin"
          className="mt-8 inline-flex rounded-full bg-black px-6 py-3 font-JetBrain text-sm text-cream transition-colors hover:bg-orange"
        >
          Return to sign in
        </Link>
      </div>
    </main>
  );
}
