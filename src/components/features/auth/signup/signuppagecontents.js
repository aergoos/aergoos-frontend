"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Container from "@/components/ui/container";
import Input from "@/components/features/input";
import Demo from "@/components/ui/demo";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Home,
  HomeIcon,
  LucideHome,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { config } from "@/lib/config";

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

export default function SignUpPageContents() {
  const router = useRouter();
  const containerRef = useRef(null);

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [stepError, setStepError] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const passwordStrength = getPasswordStrength(formData.password);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

      // left side
      tl.from(".gsap-left-panel", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        clearProps: "all",
      }).from(
        ".gsap-quote-item",
        {
          opacity: 0,
          y: 10,
          stagger: 0.08,
          duration: 0.45,
          clearProps: "all",
        },
        "<0.1",
      );

      // right side
      tl.from(
        ".gsap-badge",
        {
          opacity: 0,
          y: -10,
          duration: 0.4,
          clearProps: "all",
        },
        "<0.1",
      )
        .from(
          ".gsap-back-btn",
          {
            opacity: 0,
            x: 10,
            duration: 0.4,
            clearProps: "all",
          },
          "<",
        )
        .from(
          ".gsap-heading",
          {
            opacity: 0,
            y: 16,
            duration: 0.45,
            clearProps: "all",
          },
          "-=0.25",
        )
        .from(
          ".gsap-subheading",
          {
            opacity: 0,
            y: 12,
            duration: 0.4,
            clearProps: "all",
          },
          "-=0.2",
        )
        .from(
          ".gsap-form-item",
          {
            opacity: 0,
            y: 14,
            stagger: 0.04,
            duration: 0.45,
            clearProps: "all",
          },
          "-=0.2",
        );
    },
    { scope: containerRef },
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (statusMessage) setStatusMessage(null);
    if (stepError && (name === "username" || name === "email")) {
      setStepError("");
    }
    if (passwordError && (name === "password" || name === "confirmPassword")) {
      setPasswordError("");
    }
  };

  const handleContinue = (e) => {
    e.preventDefault();
    if (!formData.username.trim()) {
      setStepError("Please enter your username");
      return;
    }
    if (!formData.email.trim()) {
      setStepError("Please enter your email");
      return;
    }
    if (!agreeTerms) {
      setStepError("Please agree to the Privacy Policy and Terms of Service");
      return;
    }
    setStepError("");
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      return;
    }
    if (passwordStrength.score < 3) {
      setPasswordError("Password must be at least Good strength");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }

    setPasswordError("");
    setIsLoading(true);
    setStatusMessage(null);

    try {
      const res = await fetch(`${config.apiBaseUrl}/users/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_name: formData.username.trim(),
          user_email: formData.email.trim(),
          user_password: formData.password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const errMsg =
          typeof data.error === "string"
            ? data.error
            : data.error?.message ||
              data.message ||
              (res.status === 429
                ? "Too many requests. Please wait before trying again."
                : "Registration failed");
        throw new Error(errMsg);
      }

      setStatusMessage({
        type: "success",
        text: "Verification code sent. Check your email to activate your account.",
      });

      sessionStorage.setItem("pendingEmail", formData.email.trim());

      setTimeout(() => {
        router.push("/signup/confirm");
      }, 1000);
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err.message || "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main ref={containerRef} className="w-full md:py-40 py-20 overflow-hidden">
      <Container className="px-6 md:px-10 lg:px-10 xl:px-10 2xl:px-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 md:grid-cols-1 gap-10 items-center">
          {/* left */}
          <div className="hidden md:block w-full h-150 relative gsap-left-panel">
            <Demo
              className="z-50"
              frequency={25}
              speed={0.03}
              waveamplitude={0.2}
              wavescale={2.5}
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent pointer-events-none"></div>
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <p className="font-JetBrain text-sm md:text-base leading-snug drop-shadow-sm gsap-quote-item">
                &ldquo;Built to know, not to guess.&rdquo;
              </p>
              <p className="font-JetBrainLig text-xs text-white/90 mt-0.5 gsap-quote-item">
                Grounds every answer in your documents &amp; live APIs.
              </p>
            </div>
          </div>

          {/* right */}
          <div className="w-full max-w-lg mx-auto order-1 lg:order-2">
            <div className="mb-8">
              <div className="flex flex-row justify-between items-center">
                <span className="text-xs font-JetBrain uppercase tracking-widest text-blue mb-3 gsap-badge">
                  Member Access · Step {step}/2
                </span>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-xs font-JetBrainReg text-black hover:text-blue mb-3 transition-colors cursor-pointer gsap-back-btn group"
                >
                  <LucideHome />
                </Link>
              </div>
              <h1 className="font-JetBrain text-[38px] md:text-[46px] text-black leading-[1.1] tracking-tight gsap-heading">
                Create Account
              </h1>
              <p className="font-JetBrainReg text-black/70 text-sm md:text-base mt-2 gsap-subheading">
                {step === 1
                  ? "Enter your username and email to get started."
                  : "Set up your secure password to complete your account."}
              </p>
            </div>

            {statusMessage && (
              <div
                className={`p-3.5 mb-6 rounded-xl border font-JetBrainReg text-xs flex items-center gap-2.5 ${
                  statusMessage.type === "success"
                    ? "bg-green-500/10 border-green-600/30 text-green-900"
                    : "bg-blue/10 border-blue/30 text-blue"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-current"></span>
                <span>{statusMessage.text}</span>
              </div>
            )}

            <form
              onSubmit={step === 1 ? handleContinue : handleSubmit}
              className="w-full"
            >
              {/* step 1 */}
              {step === 1 && (
                <div>
                  <div className="gsap-form-item">
                    <Input
                      label="Username "
                      id="username"
                      name="username"
                      type="text"
                      required
                      value={formData.username}
                      onChange={handleChange}
                      containerClassName="md:mb-6 mb-4"
                    />
                  </div>

                  <div className="gsap-form-item">
                    <Input
                      label="Email "
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      containerClassName="md:mb-6 mb-4"
                    />
                  </div>

                  {/* terms n policy */}
                  <div className="flex items-center gap-2.5 mb-6 text-xs font-JetBrainReg gsap-form-item">
                    <label className="flex items-center gap-2.5 cursor-pointer select-none group">
                      <input
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => {
                          setAgreeTerms(e.target.checked);
                          if (stepError) setStepError("");
                        }}
                        className="w-4 h-4 rounded border-2 border-black bg-white accent-black focus:ring-0 cursor-pointer"
                      />
                      <span className="text-black/80 group-hover:text-black transition-colors">
                        I agree to the{" "}
                        <Link
                          href="/terms"
                          className="underline hover:text-blue"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Terms of Service
                        </Link>{" "}
                        &amp;{" "}
                        <Link
                          href="/privacy"
                          className="underline hover:text-blue"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Privacy Policy
                        </Link>
                      </span>
                    </label>
                  </div>

                  {stepError && (
                    <p className="font-JetBrainLig text-xs text-blue mb-4">
                      {stepError}
                    </p>
                  )}

                  {/* Continue Button */}
                  <div className="gsap-form-item">
                    <button
                      type="submit"
                      className="w-full py-3.5 px-6 rounded-full bg-black text-white font-JetBrain text-[16px] tracking-tight flex items-center justify-center gap-2.5 hover:bg-blue transition-all duration-300 ease-out cursor-pointer mt-2"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* step 2 */}
              {step === 2 && (
                <div>
                  {/* Back btn */}
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 text-xs font-JetBrainReg text-black/60 hover:text-blue mb-4 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>

                  <div className="flex flex-col justify-start gap-1 mb-6 relative">
                    <label
                      htmlFor="password"
                      className="font-JetBrainReg text-xs uppercase tracking-wider text-black/60 mb-1"
                    >
                      Password
                    </label>
                    <div className="relative flex items-center">
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        required
                        value={formData.password}
                        onChange={handleChange}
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

                    {/* realtime password strenght checker */}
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
                      {formData.password && (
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
                    {/* realtime password strenght checker */}
                  </div>

                  {/* Confirm Password */}
                  <div className="flex flex-col justify-start gap-1 mb-8 relative">
                    <label
                      htmlFor="confirmPassword"
                      className="font-JetBrainReg text-xs uppercase tracking-wider text-black/60 mb-1"
                    >
                      Confirm Password
                    </label>
                    <div className="relative flex items-center">
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className={`text-black font-JetBrainReg bg-transparent outline-none border-b-2 pb-3 pr-10 focus:border-blue w-full duration-300 ease-in-out ${
                          passwordError ? "border-blue" : "border-black"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-1 bottom-3 text-black/60 hover:text-black focus:outline-none p-1 transition-colors cursor-pointer"
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {passwordError && (
                      <span className="font-JetBrainLig text-xs text-red-600 mt-1">
                        {passwordError}
                      </span>
                    )}
                  </div>

                  {/* Sign Up Button */}
                  <button
                    type="submit"
                    disabled={
                      isLoading ||
                      formData.password.length < 8 ||
                      passwordStrength.score < 3
                    }
                    className="w-full py-3.5 px-6 rounded-full bg-black text-white font-JetBrain text-[16px] tracking-tight flex items-center justify-center gap-2.5 hover:bg-blue transition-all duration-300 ease-out cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <span className="inline-flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        Signing Up...
                      </span>
                    ) : (
                      <>
                        <span>Sign Up</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              )}

              <div className="relative my-7 flex items-center justify-center gsap-form-item">
                <div className="w-full border-t border-black/20"></div>
                <span className="absolute bg-white px-3 font-JetBrainLig text-xs text-black/50 uppercase tracking-widest">
                  or continue with
                </span>
              </div>

              {/* Already have account */}
              <div className="mt-8 text-center text-xs font-JetBrainLig text-black/70 gsap-form-item">
                <span>Already have an account?</span>{" "}
                <Link
                  href="/signin"
                  className="font-JetBrain text-blue hover:text-black hover:underline transition-colors duration-200"
                >
                  Sign In
                </Link>
              </div>
            </form>
          </div>
        </div>
      </Container>
    </main>
  );
}
