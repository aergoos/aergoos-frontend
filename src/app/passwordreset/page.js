import React from "react";
import Footer from "@/components/layouts/footer";
import PasswordResetPageContents from "@/components/features/auth/passwordreset/passwordresetpagecontents";

export const metadata = {
  title: "Reset Password - Aergoos",
  description: "Reset your Aergoos account password securely.",
};

export default function PasswordReset() {
  return (
    <section className="min-h-screen bg-white text-black flex flex-col justify-between selection:bg-blue selection:text-white">
      <PasswordResetPageContents />
      <Footer />
    </section>
  );
}
