"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Container from "@/components/ui/container";
import Input from "@/components/features/input";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LucideHome,
  RotateCw,
  CheckCircle2,
} from "lucide-react";
import { config } from "@/lib/config";
import { code } from "three/tsl";

function getPasswordStrength(password) {
  if (!password) {
    return {
      score: 0,
      label: "",
      barColor: "bg-black/15",
      textColor: "text-black/45",
      hint: "",
    };
  }
  const hasLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const allRequired = hasLength && hasUpper && hasNumber && hasSymbol;

  const missing = !hasLength
    ? "8+ characters"
    : !hasUpper
      ? "an uppercase letter"
      : !hasNumber
        ? "a number"
        : !hasSymbol
          ? "a symbol"
          : "";

  const metCount = [hasLength, hasUpper, hasNumber, hasSymbol].filter(
    Boolean,
  ).length;
  const score = allRequired
    ? password.length >= 12 && /[a-z]/.test(password)
      ? 4
      : 3
    : Math.min(metCount, 2);

  if (score <= 1) {
    return {
      score: 1,
      label: "Weak",
      barColor: "bg-red-500",
      textColor: "text-red-600",
      hint: missing ? `Add ${missing}` : "",
    };
  }
  if (score === 2) {
    return {
      score: 2,
      label: "Fair",
      barColor: "bg-amber-500",
      textColor: "text-amber-600",
      hint: missing ? `Add ${missing}` : "",
    };
  }
  if (score === 3) {
    return {
      score: 3,
      label: "Good",
      barColor: "bg-blue",
      textColor: "text-blue",
      hint: "Meets all requirements",
    };
  }
  return {
    score: 4,
    label: "Strong",
    barColor: "bg-green-600",
    textColor: "text-green-600",
    hint: "Ready to use",
  };
}

export default function PasswordResetPageContents() {
  const router = useRouter();
  const containerRef = useRef(null);
  const inputRefs = useRef([]);

  const [step, setStep] = useState(1);
  const prevStepRef = useRef(step);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [passwords, setPasswords] = useState({
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [statusMessage, setStatusMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(45);

  const canResend = resendTimer === 0;
  const passwordStrength = getPasswordStrength(passwords.password);

  // resend countdown
  useEffect(() => {
    if (step !== 2 || resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  useEffect(() => {
    if (step === 2 && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [step]);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

      tl.from(".gsap-badge", {
        opacity: 0,
        y: 20,
        duration: 0.45,
        clearProps: "all",
      })
        .from(
          ".gsap-back-btn",
          {
            opacity: 0,
            y: 20,
            duration: 0.45,
            clearProps: "all",
          },
          "<",
        )
        .from(
          ".gsap-heading",
          {
            opacity: 0,
            y: 22,
            duration: 0.5,
            clearProps: "all",
          },
          "-=0.3",
        )
        .from(
          ".gsap-subheading",
          {
            opacity: 0,
            y: 18,
            duration: 0.45,
            clearProps: "all",
          },
          "-=0.25",
        )
        .from(
          ".gsap-form-item",
          {
            opacity: 0,
            y: 20,
            stagger: 0.05,
            duration: 0.45,
            clearProps: "all",
          },
          "-=0.25",
        );
    },
    { scope: containerRef },
  );

  useGSAP(
    () => {
      if (prevStepRef.current === step) return;
      prevStepRef.current = step;

      gsap.fromTo(
        ".gsap-step-content",
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: "power2.out",
          clearProps: "all",
        },
      );
      gsap.fromTo(
        ".gsap-subheading",
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          ease: "power2.out",
          clearProps: "all",
        },
      );
    },
    { dependencies: [step], scope: containerRef },
  );

  //step uno
  const handleSendCode = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setErrorMessage("Please enter your email address");
      return;
    }

    setErrorMessage("");
    setStatusMessage(null);
    setIsLoading(true);

    // email verify
    try {
      const res = await fetch(
        `${config.apiBaseUrl}/users/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_email: email.trim(),
          }),
        },
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const errMsg =
          typeof data.error === "string"
            ? data.error
            : data.error?.message ||
              (typeof data.err === "string" ? data.err : data.err?.message) ||
              data.message ||
              (res.status === 429
                ? "Too many requests. Please wait before trying again."
                : `Could not process password reset (${res.status})`);
        throw new Error(errMsg);
      }

      setTimeout(() => {
        setIsLoading(false);
        setResendTimer(45);
        setStatusMessage({
          type: "info",
          text: `Reset code sent to ${email}`,
        });
        setStep(2);
      }, 900);
    } catch (err) {
      setIsLoading(false);
      setStatusMessage({
        type: "error",
        text: err.message || "Email not found",
      });
    }
    // email verify
  };

  // otp handle
  const handleOtpChange = (index, value) => {
    const cleanValue = value.replace(/\D/g, "");
    if (errorMessage) setErrorMessage("");

    const updatedOtp = [...otp];
    if (cleanValue.length > 1) {
      const pasted = cleanValue.slice(0, 6).split("");
      pasted.forEach((digit, i) => {
        if (i < 6) updatedOtp[i] = digit;
      });
      setOtp(updatedOtp);
      const nextIndex = Math.min(pasted.length, 5);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    updatedOtp[index] = cleanValue;
    setOtp(updatedOtp);

    if (cleanValue && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        const updatedOtp = [...otp];
        updatedOtp[index - 1] = "";
        setOtp(updatedOtp);
        inputRefs.current[index - 1]?.focus();
      } else if (otp[index]) {
        const updatedOtp = [...otp];
        updatedOtp[index] = "";
        setOtp(updatedOtp);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pasteData) return;

    const updatedOtp = [...otp];
    pasteData.split("").forEach((char, i) => {
      if (i < 6) updatedOtp[i] = char;
    });
    setOtp(updatedOtp);

    const focusIndex = Math.min(pasteData.length, 5);
    inputRefs.current[focusIndex]?.focus();
  };

  const handleResend = async () => {
    if (!canResend || !email.trim()) return;
    setErrorMessage("");
    setResendTimer(45);

    try {
      const res = await fetch(
        `${config.apiBaseUrl}/users/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_email: email.trim(),
          }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errMsg =
          typeof data.error === "string"
            ? data.error
            : data.error?.message ||
              data.message ||
              `Could not resend reset code (${res.status})`;
        throw new Error(errMsg);
      }
      setStatusMessage({
        type: "info",
        text: `A new reset code has been sent to ${email}`,
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err.message || "Could not resend reset code",
      });
    }
  };

  // step dos
  const handleVerifyCode = (e) => {
    e.preventDefault();
    const fullCode = otp.join("");
    if (fullCode.length < 6) {
      setErrorMessage("Please enter the complete 6-digit verification code");
      return;
    }

    setErrorMessage("");
    setStatusMessage(null);
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setStep(3);
    }, 800);
  };

  // step tress
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswords((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage("");
    if (statusMessage) setStatusMessage(null);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (passwords.password.length < 8) {
      setErrorMessage("Password must be at least 8 characters");
      return;
    }
    if (passwordStrength.score < 3) {
      setErrorMessage("Password must be at least Good strength");
      return;
    }
    if (passwords.password !== passwords.confirmPassword) {
      setErrorMessage("Passwords do not match");
      return;
    }

    setErrorMessage("");
    setIsLoading(true);
    setStatusMessage(null);

    try {
      const res = await fetch(
        `${config.apiBaseUrl}/users/auth/verify-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_email: email.trim(),
            otp: otp.join("").trim(),
            new_password: passwords.password,
          }),
        },
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const errMsg =
          typeof data.error === "string"
            ? data.error
            : data.error?.message ||
              (typeof data.err === "string" ? data.err : data.err?.message) ||
              data.message ||
              (res.status === 429
                ? "Too many requests. Please wait before trying again."
                : `Could not reset password (${res.status})`);
        throw new Error(errMsg);
      }

      setStatusMessage({
        type: "success",
        text:
          data.message ||
          "Password updated successfully! Redirecting to Sign In...",
      });

      setTimeout(() => {
        router.push("/signin");
      }, 1200);
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err.message || "Could not reset password. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const stepSubheadings = {
    1: "Enter the email associated with your account and we'll send a verification code.",
    2: `Enter the 6-digit code sent to ${email || "your email"} to continue.`,
    3: "Create a strong new password for your Aergoos account.",
  };

  return (
    <main
      ref={containerRef}
      className="w-full h-screen flex items-center justify-center overflow-hidden"
    >
      <Container className="px-6 md:px-10 lg:px-10 xl:px-10 2xl:px-0 relative">
        <div className="w-full max-w-lg mx-auto">
          <div className="mb-8">
            <div className="flex flex-row justify-between items-center">
              <span className="text-xs text-blue font-JetBrain uppercase tracking-widest mb-3 gsap-badge">
                Account Recovery · Step {step} of 3
              </span>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-JetBrainReg text-black hover:text-blue mb-3 transition-colors cursor-pointer gsap-back-btn group"
                aria-label="Back to home"
              >
                <LucideHome />
              </Link>
            </div>
            <h1 className="font-JetBrain text-[38px] md:text-[46px] text-black leading-[1.1] tracking-tight gsap-heading">
              Reset Password
            </h1>
            <p className="font-JetBrainReg text-black/70 text-sm md:text-base mt-2 gsap-subheading">
              {stepSubheadings[step]}
            </p>
          </div>

          {statusMessage && (
            <div
              className={`w-fit px-4 py-3 mb-6 rounded-xl border font-JetBrainReg text-xs inline-flex items-center gap-2.5 ${
                statusMessage.type === "error"
                  ? "bg-red-500/10 border-red-500/30 text-red-600"
                  : statusMessage.type === "success"
                    ? "bg-green-500/10 border-green-600/30 text-green-600"
                    : "bg-blue/10 border-blue/30 text-green-600"
              }`}
            >
              {statusMessage.type === "success" && (
                <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* step uno */}
          {step === 1 && (
            <form
              onSubmit={handleSendCode}
              className="w-full gsap-step-content"
            >
              <div className="gsap-form-item">
                <Input
                  label="Email"
                  id="reset-email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMessage) setErrorMessage("");
                  }}
                  containerClassName="md:mb-6 mb-4"
                />
              </div>

              {errorMessage && (
                <p className="font-JetBrainLig text-xs text-navy mb-4">
                  {errorMessage}
                </p>
              )}

              <div className="gsap-form-item">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 px-6 rounded-full bg-black text-white font-JetBrain text-[16px] tracking-tight flex items-center justify-center gap-2.5 hover:bg-blue duration-300 ease-out cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Sending Code...
                    </span>
                  ) : (
                    <>
                      <span>Send Reset Code</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
          {/* step uno */}

          {/* step dos */}
          {step === 2 && (
            <form
              onSubmit={handleVerifyCode}
              className="w-full gsap-step-content"
            >
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setErrorMessage("");
                  setStatusMessage(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-JetBrainReg text-black/60 hover:text-blue mb-5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Change email</span>
              </button>

              <div className="mb-6">
                <label className="block font-JetBrainReg text-xs uppercase tracking-wider text-black/60 mb-3">
                  6-Digit Verification Code
                </label>
                <div
                  className="grid grid-cols-6 gap-2 sm:gap-3"
                  onPaste={handleOtpPaste}
                >
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        inputRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className={`h-14 sm:h-16 text-center font-JetBrain text-2xl sm:text-3xl bg-transparent outline-none border-b-2 transition-all duration-200 ${
                        digit
                          ? "border-black font-semibold text-black"
                          : "border-black/30 text-black focus:border-blue"
                      }`}
                      aria-label={`Digit ${index + 1}`}
                    />
                  ))}
                </div>
                {errorMessage && (
                  <p className="font-JetBrainLig text-xs text-navy mt-3">
                    {errorMessage}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between mb-8 text-xs font-JetBrainReg">
                <span className="text-black/60">
                  Didn&apos;t receive the code?
                </span>
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResend}
                    className="inline-flex items-center gap-1.5 text-blue cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Resend code</span>
                  </button>
                ) : (
                  <span className="text-black/40 font-JetBrainLig">
                    Resend in {resendTimer}s
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || otp.join("").length < 6}
                className="w-full py-3.5 px-6 rounded-full bg-black text-white font-JetBrain text-[16px] tracking-tight flex items-center justify-center gap-2.5 hover:bg-blue duration-300 ease-out cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Verifying...
                  </span>
                ) : (
                  <>
                    <span>Verify Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
          {/* step dos */}

          {/* step tress */}
          {step === 3 && (
            <form
              onSubmit={handleResetPassword}
              className="w-full gsap-step-content"
            >
              <div className="flex flex-col justify-start gap-1 mb-6 relative">
                <label
                  htmlFor="new-password"
                  className="font-JetBrainReg text-xs uppercase tracking-wider text-black/60 mb-1"
                >
                  New Password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="new-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={passwords.password}
                    onChange={handlePasswordChange}
                    className="text-black font-JetBrainReg bg-transparent outline-none border-b-2 border-black pb-3 pr-10 focus:border-blue w-full duration-300 ease-in-out"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-1 bottom-3 text-black/60 hover:text-black focus:outline-none p-1 transition-colors cursor-pointer"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* real-time password strenght checker */}
                <div className="mt-2.5">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1 rounded-full transition-colors duration-300 ${
                          passwordStrength.score >= level
                            ? passwordStrength.barColor
                            : "bg-black/10"
                        }`}
                      />
                    ))}
                  </div>
                  {passwords.password && (
                    <div className="flex items-center justify-between mt-1.5 text-[11px] font-JetBrainReg">
                      <span className={passwordStrength.textColor}>
                        {passwordStrength.label}
                      </span>
                      {passwordStrength.hint && (
                        <span className="text-black/45 font-JetBrainLig">
                          {passwordStrength.hint}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                {/* real-time password strenght checker */}
              </div>

              <div className="flex flex-col justify-start gap-1 mb-8 relative">
                <label
                  htmlFor="confirm-new-password"
                  className="font-JetBrainReg text-xs uppercase tracking-wider text-black/60 mb-1"
                >
                  Confirm New Password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="confirm-new-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={passwords.confirmPassword}
                    onChange={handlePasswordChange}
                    className={`text-black font-JetBrainReg bg-transparent outline-none border-b-2 pb-3 pr-10 focus:border-blue w-full duration-300 ease-in-out ${
                      errorMessage ? "border-blue" : "border-black"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-1 bottom-3 text-black/60 hover:text-black focus:outline-none p-1 transition-colors cursor-pointer"
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errorMessage && (
                  <span className="font-JetBrainLig text-xs text-red-600 mt-1">
                    {errorMessage}
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={
                  isLoading ||
                  passwords.password.length < 8 ||
                  passwordStrength.score < 3
                }
                className="w-full py-3.5 px-6 rounded-full bg-black text-white font-JetBrain text-[16px] tracking-tight flex items-center justify-center gap-2.5 hover:bg-blue duration-300 ease-out cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Updating Password...
                  </span>
                ) : (
                  <>
                    <span>Reset Password</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
          {/* step tress */}

          <div className="relative my-7 flex items-center justify-center gsap-form-item">
            <div className="w-full border-t border-black/20"></div>
            <span className="absolute bg-white px-3 font-JetBrainLig text-xs text-black/50 uppercase tracking-widest">
              or
            </span>
          </div>

          <div className="mt-8 text-center text-xs font-JetBrainLig text-black/70 gsap-form-item">
            <span>Remember your password?</span>{" "}
            <Link
              href="/signin"
              className="font-JetBrain text-blue hover:text-black hover:underline transition-colors duration-200"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}
