"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Container from "@/components/ui/container";
import { LucideHome } from "lucide-react";

const TOTAL_STEPS = 5;

export default function StepShell({ step, title, subtitle, children }) {
  const containerRef = useRef(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

      tl.from(".gsap-step-badge", {
        opacity: 0,
        y: 18,
        duration: 0.4,
        clearProps: "all",
      });

      if (step === 1) {
        tl.from(
          ".gsap-step-home",
          {
            opacity: 0,
            y: 18,
            duration: 0.4,
            clearProps: "all",
          },
          "<"
        );
      }

      tl.from(
          ".gsap-step-progress",
          {
            opacity: 0,
            y: 14,
            duration: 0.35,
            clearProps: "all",
          },
          "-=0.25"
        )
        .from(
          ".gsap-step-heading",
          {
            opacity: 0,
            y: 20,
            duration: 0.45,
            clearProps: "all",
          },
          "-=0.25"
        )
        .from(
          ".gsap-step-subheading",
          {
            opacity: 0,
            y: 16,
            duration: 0.4,
            clearProps: "all",
          },
          "-=0.25"
        )
        .from(
          ".gsap-step-item",
          {
            opacity: 0,
            y: 18,
            stagger: 0.05,
            duration: 0.45,
            clearProps: "all",
          },
          "-=0.2"
        );
    },
    { scope: containerRef }
  );

  const progressPct = Math.round((step / TOTAL_STEPS) * 100);

  return (
    <main
      ref={containerRef}
      className="w-full min-h-screen bg-white text-black flex items-center justify-center py-16 md:py-24 overflow-hidden selection:bg-blue selection:text-white"
    >
      <Container className="px-6 md:px-10 lg:px-10 xl:px-10 2xl:px-0">
        <div className="w-full max-w-xl mx-auto">
          {/* top contents */}
          <div className="flex flex-row justify-between items-center mb-3">
            <span className="text-xs text-blue font-JetBrain uppercase tracking-widest gsap-step-badge">
              Agent Setup · Step {step} of {TOTAL_STEPS}
            </span>
            {step === 1 && (
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-JetBrainReg text-black hover:text-blue transition-colors cursor-pointer gsap-step-home"
                aria-label="Back to home"
              >
                <LucideHome className="w-4 h-4" />
              </Link>
            )}
          </div>

          {/* progress barrrrrr */}
          <div className="w-full h-1 bg-black/10 rounded-full overflow-hidden mb-8 gsap-step-progress">
            <div
              className="h-full bg-blue rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* headddd */}
          <div className="mb-8">
            <h1 className="font-JetBrain text-[34px] md:text-[44px] text-black leading-[1.1] tracking-tight gsap-step-heading">
              {title}
            </h1>
            {subtitle && (
              <p className="font-JetBrainReg text-black/70 text-sm md:text-base mt-2 gsap-step-subheading">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </div>
      </Container>
    </main>
  );
}
