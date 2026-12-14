"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Pure continuous exponential damping (lerp without duration/easing) so repeated
// wheel ticks blend seamlessly with zero velocity-reset jerks — buttery 120Hz phone feel.
const LENIS_OPTIONS = {
  autoRaf: false,
  lerp: 0.07,
  smoothWheel: true,
  wheelMultiplier: 1.15,
  syncTouch: true,
  syncTouchLerp: 0.075,
  touchInertiaExponent: 1.75,
  touchMultiplier: 1.6,
  overscroll: true,
  autoResize: true,
};

function ScrollSync() {
  const pathname = usePathname();
  const prevPathnameRef = useRef(pathname);

  // Only sync ScrollTrigger when scroll actually moves and triggers exist
  const lenis = useLenis(() => {
    if (ScrollTrigger.getAll().length > 0) {
      ScrollTrigger.update();
    }
  });

  // Reset scroll only when navigating to a different route
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      lenis?.scrollTo(0, { immediate: true });
    }
  }, [pathname, lenis]);

  // Warm up dimensions after fonts/layout settle so the very first scroll is silky
  useEffect(() => {
    if (!lenis) return;
    let cancelled = false;
    const warmUp = () => {
      if (!cancelled) {
        lenis.resize();
        ScrollTrigger.refresh();
      }
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(warmUp);
    }
    const rafId = requestAnimationFrame(warmUp);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [lenis]);

  return null;
}

export default function SmoothScroll({ children }) {
  const lenisRef = useRef(null);

  useEffect(() => {
    // Dedicated native rAF loop with tightly clamped frame delta (max 24ms)
    // so WebGL frames or initial paint spikes never cause a visible scroll jump.
    let rafId = 0;
    let virtualTime = 0;
    let lastTime = performance.now();

    const loop = (now) => {
      const dt = Math.min(Math.max(now - lastTime, 0), 24);
      lastTime = now;
      virtualTime += dt;

      const lenis = lenisRef.current?.lenis;
      if (lenis) {
        lenis.raf(virtualTime);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <ReactLenis root ref={lenisRef} options={LENIS_OPTIONS}>
      <ScrollSync />
      {children}
    </ReactLenis>
  );
}
