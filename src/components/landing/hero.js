import React from "react";
import Container from "../ui/container";
import TryFree from "../features/tryfree";
import Link from "next/link";

const HERO_PLANET_PARAMS = {
  background: "#ffffe7",
  ink: "#d9521d",
  center: [0.74, 0.5],
  size: 0.9,
  stars: 2.8,
  grain: 2.0,
  stippleSize: 1.3,
  craters: 1.4,
  relief: 1.3,
  maria: 0.75,
  rocks: 7200,
  dust: 1.6,
  haze: 1.35,
};

export default function Hero() {
  return (
    <section>
      <Container className="relative z-20 h-[80vh] pt-50 pointer-events-none">
        <div className="flex flex-col items-center justify-center text-center">
          <h1
            data-shatter
            className="font-Gambetta text-[98px] font-bold text-white leading-[1.08] tracking-wide flex flex-col items-center"
          >
            <span>
              Built to <span className=" text-blue ">know</span>,
            </span>
            <span className="-mt-6">not to guess.</span>
          </h1>

          <p
            data-shatter
            className="font-JetBrainReg text-[18px] text-white/80 mt-6 leading-relaxed max-w-[40%] text-center "
          >
            Deploy AI support agents trained on your documents and live data—no
            AI team required.
          </p>

          <div className="pointer-events-auto flex flex-row items-center justify-center gap-3.5 mt-8">
            <TryFree href="/getstarted" />
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-full bg-white/14 text-white px-6 py-2.5 text-[15px] font-JetBrainReg font-medium backdrop-blur-sm"
            >
              Talk to Sales
            </Link>
          </div>
        </div>
      </Container>
      <img
        src="/images/bg.jpg"
        alt=""
        className="absolute left-0 top-0 w-full h-screen object-cover pointer-events-none select-none"
        style={{
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 42%, rgba(0,0,0,0.88) 54%, rgba(0,0,0,0.62) 66%, rgba(0,0,0,0.32) 77%, rgba(0,0,0,0.12) 86%, rgba(0,0,0,0.03) 93%, rgba(0,0,0,0) 98%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 42%, rgba(0,0,0,0.88) 54%, rgba(0,0,0,0.62) 66%, rgba(0,0,0,0.32) 77%, rgba(0,0,0,0.12) 86%, rgba(0,0,0,0.03) 93%, rgba(0,0,0,0) 98%, rgba(0,0,0,0) 100%)",
        }}
      />
    </section>
  );
}
