import React from "react";
import Footer from "@/components/layouts/footer";
import SignUpPageContents from "@/components/features/auth/signup/signuppagecontents";

export const metadata = {
  title: "Sign Up - Aergoos",
  description: "Create an account to build and deploy your autonomous AI support agent.",
};

export default function SignUp() {
  return (
    <section className="min-h-screen bg-white text-black flex flex-col justify-between selection:bg-blue selection:text-white">
      <SignUpPageContents />
      <Footer />
    </section>
  );
}
