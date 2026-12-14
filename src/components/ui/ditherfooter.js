"use client";

import * as React from "react";
import Link from "next/link";

const PRESETS = {
  aergoos: {
    paper: "#fffbf4",
    ink: "#0a3687",
    muted: "rgba(10, 54, 135, 0.65)",
    line: "rgba(10, 54, 135, 0.14)",
    heart: "#0a3687",
    tones: [
      "#fffbf4",
      "#b9d5f5",
      "#6ba4e8",
      "#3a6db7",
      "#0a3687",
      "#061f52",
    ],
  },
  ember: {
    paper: "#0A0A0A",
    ink: "#ffffe7",
    muted: "rgba(255, 255, 231, 0.65)",
    line: "rgba(217, 82, 29, 0.25)",
    heart: "#d9521d",
    tones: [
      "#0a0a0a",
      "#381a0e",
      "#672a13",
      "#9b3c17",
      "#d9521d",
      "#ec824d",
      "#ffb27c",
    ],
  },
};

const SANS_STACK = 'var(--font-Karma), "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
const MONO_STACK = 'var(--font-JetBrain), "JetBrains Mono", monospace';

export function resolveFont(font, fallback) {
  if (!font) return fallback;
  const f = String(font).trim();
  if (!f) return fallback;
  if (f.startsWith("var(")) return f;
  const clean = f.startsWith("font-") ? f.slice(5) : f;
  if (clean === "JetBrain") return 'var(--font-JetBrain), "JetBrain", monospace';
  if (clean === "JetBrainReg") return 'var(--font-JetBrainReg), "JetBrainReg", monospace';
  if (clean === "JetBrainLig") return 'var(--font-JetBrainLig), "JetBrainLig", monospace';
  if (clean === "Karma") return 'var(--font-Karma), "Karma", serif';
  if (clean === "mono" || clean === "monospace") return "monospace";
  if (clean === "sans" || clean === "sans-serif") return "sans-serif";
  if (clean === "serif") return "serif";
  if (f.startsWith("font-")) return `var(--font-${clean}), "${clean}", sans-serif`;
  return f;
}

export function resolveTracking(tracking, fallback = "-0.05em") {
  if (!tracking) return fallback;
  const t = String(tracking).trim();
  if (t === "tracking-tighter") return "-0.05em";
  if (t === "tracking-tight") return "-0.025em";
  if (t === "tracking-normal") return "0em";
  if (t === "tracking-wide") return "0.025em";
  if (t === "tracking-wider") return "0.05em";
  if (t === "tracking-widest") return "0.1em";
  return t;
}

export function rdfHex(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || "").trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function rdfPack(rgb) {
  return ((255 << 24) | (rgb[2] << 16) | (rgb[1] << 8) | rgb[0]) >>> 0;
}

export const RDF_BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36,
  14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23,
  61, 29, 53, 21,
].map((v) => (v + 0.5) / 64);

export function rdfDither(tone, n, b) {
  const t = tone < 0 ? 0 : tone > 1 ? 1 : tone;
  const v = Math.floor(t * (n - 1) + b);
  return v > n - 1 ? n - 1 : v;
}

export function rdfHash(x, y, seed) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function rdfNoise(x, y, seed) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = rdfHash(xi, yi, seed), b = rdfHash(xi + 1, yi, seed);
  const c = rdfHash(xi, yi + 1, seed), d = rdfHash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function rdfFbm(x, y, seed, octaves) {
  let sum = 0, amp = 0.5, norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += rdfNoise(x, y, seed + o * 31) * amp;
    norm += amp;
    x *= 2.03;
    y *= 2.03;
    amp *= 0.5;
  }
  return norm > 0 ? sum / norm : 0;
}

export function rdfSmooth(e0, e1, x) {
  const t = e1 === e0 ? (x < e0 ? 0 : 1) : Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

export function rdfEase(t) {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return 1 - Math.pow(1 - c, 3);
}

export function rdfRidgeline(cols, rows, i, layers, seed, margin) {
  const k = layers > 1 ? i / (layers - 1) : 1;
  const n = cols + margin * 2;
  const out = new Float32Array(n);
  const base = rows * (0.38 + 0.66 * Math.pow(k, 1.4));
  const amp = rows * (0.24 + 0.28 * k);
  const freq = 6 - 3.8 * k;
  const flankL = rows * 0.52 * k * k * k * (0.55 + 0.6 * rdfHash(i, 11, seed));
  const flankR = rows * 0.52 * k * k * k * (0.55 + 0.6 * rdfHash(i, 13, seed));
  const ceil = rows * 0.17;
  const tilt = (rdfHash(i, 7, seed) - 0.5) * rows * 0.34 * (0.4 + k);
  const s = (seed | 0) * 13 + i * 101;
  for (let x = 0; x < n; x++) {
    const u = (x - margin) / cols;
    const r1 = 1 - Math.abs(rdfNoise(u * freq + i * 3.7, 0.5, s) * 2 - 1);
    const r2 = 1 - Math.abs(rdfNoise(u * freq * 2.3, 3.5, s + 1) * 2 - 1);
    const f = rdfFbm(u * freq * 4.1, 9.5, s + 2, 3);
    const h = r1 * r1 * 0.62 + r2 * 0.24 + f * 0.14;
    const e = Math.min(1.2, Math.abs(u * 2 - 1));
    const y = base - h * amp + tilt * (u - 0.5) * 2 - (u < 0.5 ? flankL : flankR) * e * e * Math.sqrt(e);
    out[x] = y < ceil ? ceil - (ceil - y) * 0.25 : y;
  }
  return out;
}

export function rdfElevation(crest, rows, layer, layers) {
  const up = rows > 0 ? 1 - Math.min(1, Math.max(0, crest / rows)) : 0;
  return Math.round(420 + up * 2600 + (layers - 1 - layer) * 140);
}

const RDF_CSS = `
.rdf-root{position:relative;display:flex;flex-direction:column;width:100%;overflow:hidden;isolation:isolate;background:var(--rdf-paper);color:var(--rdf-ink);font-family:var(--rdf-sans);-webkit-font-smoothing:antialiased;--rdf-pad:clamp(16px,3.5vw,36px);border-top:1px solid var(--rdf-line)}
.rdf-container{position:relative;z-index:2;width:100%;max-width:var(--rdf-max);margin:0 auto;padding:0 var(--rdf-pad);box-sizing:border-box}
.rdf-r{opacity:0;transform:translateY(12px);filter:blur(5px);transition:opacity .9s cubic-bezier(.2,.7,.1,1),transform 1s cubic-bezier(.2,.7,.1,1),filter .9s ease;transition-delay:calc(var(--d,0)*1ms)}
.rdf-in .rdf-r{opacity:1;transform:none;filter:none}
.rdf-top{position:relative;z-index:2;display:grid;grid-template-columns:minmax(0,1.9fr) repeat(var(--rdf-n),minmax(0,1fr));gap:clamp(24px,4vw,40px);padding:clamp(48px,6vw,76px) 0 clamp(44px,5vw,68px)}
.rdf-brand{display:flex;flex-direction:column;align-items:flex-start;gap:20px}
.rdf-logo{display:inline-flex;align-items:center;gap:var(--rdf-logo-gap,6px);color:var(--rdf-ink);text-decoration:none;font-family:var(--rdf-logo-font,var(--rdf-sans));font-size:var(--rdf-logo-size,24px);font-weight:700;letter-spacing:-.02em;line-height:1}
.rdf-logo-icon{width:auto;height:var(--rdf-logo-icon-h,clamp(20px,1.25em,32px));max-height:36px;display:block;object-fit:contain}
.rdf-mark{width:32px;height:22px;display:block;overflow:visible;color:var(--rdf-accent)}
.rdf-mark rect{fill:var(--rdf-paper);transition:transform .7s cubic-bezier(.2,.7,.1,1)}
.rdf-logo:hover .rdf-mist-a{transform:translateX(4px)}
.rdf-logo:hover .rdf-mist-b{transform:translateX(-5px)}
.rdf-tag{margin:0;max-width:34ch;font-family:var(--rdf-tag-font,var(--rdf-sans));font-size:var(--rdf-tag-size,14px);line-height:1.6;color:var(--rdf-muted);text-wrap:pretty}
.rdf-col h3{margin:4px 0 18px;font-family:var(--rdf-heading-font,var(--rdf-mono));font-size:var(--rdf-heading-size,11.5px);font-weight:600;line-height:1;letter-spacing:var(--rdf-heading-tracking,-0.05em);text-transform:uppercase;color:var(--rdf-heading-color,var(--rdf-accent))}
.rdf-col ul{list-style:none;margin:0;padding:0;display:grid;gap:var(--rdf-link-gap,7px)}
.rdf-link{position:relative;display:inline-flex;align-items:center;gap:8px;color:var(--rdf-muted);text-decoration:none;font-family:var(--rdf-link-font,var(--rdf-sans));font-size:var(--rdf-link-size,14px);line-height:1.35;letter-spacing:-.005em;transition:color .3s ease,transform .5s cubic-bezier(.2,.7,.1,1)}
.rdf-link::before{content:"";position:absolute;left:-12px;top:50%;width:7px;height:1px;background:var(--rdf-hover-color,var(--rdf-accent));transform:scaleX(0);transform-origin:0 50%;transition:transform .45s cubic-bezier(.2,.7,.1,1)}
.rdf-link:hover{color:var(--rdf-hover-color,var(--rdf-ink));transform:translateX(7px)}
.rdf-link:hover::before{transform:scaleX(1)}
.rdf-badge{font:600 9px/1 var(--rdf-mono);letter-spacing:.1em;text-transform:uppercase;padding:3px 6px 2px;border-radius:99px;color:var(--rdf-accent);background:color-mix(in srgb,var(--rdf-accent) 15%,transparent)}
.rdf-link:focus-visible,.rdf-logo:focus-visible{outline:1px solid var(--rdf-accent);outline-offset:4px;border-radius:3px}
.rdf-bar{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:16px;padding:24px 0 clamp(48px,6vw,84px);font-family:var(--rdf-copy-font,var(--rdf-sans));font-size:var(--rdf-copy-size,13px);color:var(--rdf-muted);border-top:1px solid var(--rdf-line)}
.rdf-bar p{margin:0}
.rdf-scene{position:relative;z-index:1;width:100%;height:var(--rdf-scene-min);min-height:var(--rdf-scene-min);margin-top:-36px;overflow:hidden;flex:1 1 auto}
.rdf-scene canvas{position:absolute;left:0;bottom:0;display:block;width:100%;max-width:none}
.rdf-alt{position:absolute;left:0;top:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .35s ease;font:500 10.5px/1 var(--rdf-mono);letter-spacing:.08em;color:var(--rdf-ink)}
.rdf-alt i{position:absolute;left:-4px;top:-4px;width:8px;height:8px;border-radius:50%;background:var(--rdf-accent);box-shadow:0 0 0 2px var(--rdf-paper),0 0 8px var(--rdf-accent)}
.rdf-alt b{position:absolute;left:-.5px;bottom:6px;width:1px;height:26px;background:var(--rdf-accent);opacity:.75}
.rdf-alt span{position:absolute;left:0;bottom:34px;transform:translateX(-50%);white-space:nowrap;padding:5px 8px 4px;border-radius:6px;background:color-mix(in srgb,var(--rdf-paper) 92%,black);box-shadow:0 0 0 1px var(--rdf-line);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:var(--rdf-ink)}
@media (max-width:760px){
  .rdf-top{grid-template-columns:minmax(0,1fr) minmax(0,1fr);row-gap:36px}
  .rdf-brand{grid-column:1 / -1}
  .rdf-bar{flex-direction:column;align-items:flex-start;gap:10px}
  .rdf-scene{margin-top:-40px;height:clamp(280px,45vh,440px);min-height:clamp(280px,45vh,440px)}
}
@media (max-width:480px){
  .rdf-root{--rdf-heading-size:clamp(14px,4vw,18px);--rdf-link-size:clamp(13px,3.5vw,16px);--rdf-logo-size:clamp(20px,5.5vw,26px)}
  .rdf-top{grid-template-columns:1fr 1fr;gap:24px 16px;padding:32px 0 24px}
  .rdf-brand{grid-column:1 / -1;gap:14px}
  .rdf-tag{font-size:13px;max-width:100%}
  .rdf-col h3{margin:2px 0 12px}
  .rdf-col ul{gap:6px}
  .rdf-bar{font-size:12px;padding:16px 0 28px}
  .rdf-scene{margin-top:-20px;height:clamp(240px,38vh,360px);min-height:clamp(240px,38vh,360px)}
}
@media (max-width:340px){
  .rdf-top{grid-template-columns:1fr}
}
@media (prefers-reduced-motion:reduce){.rdf-r,.rdf-link,.rdf-link::before,.rdf-mark rect{transition:none}.rdf-r{filter:none}}
`;

export default function DitherFooter({
  name = "AERGOOS",
  brandHref = "/",
  logo,
  tagline,
  columns,
  pricingHref = "/#pricing",
  docsHref = "/docs",
  resourcesHref = "/resources",
  aboutHref = "/about",
  contactHref = "/contact",
  privacyHref = "/privacy",
  termsHref = "/terms",
  securityHref = "/security",
  copyright,
  preset = "aergoos",
  palette,
  bgColor,
  textColor,
  mutedColor,
  lineColor,
  accentColor,
  headingColor,
  hoverColor,
  tones: tonesProp,
  seed = 23,
  ridges = 7,
  pixel = 2,
  mist = 0.8,
  drift = 1,
  radius = 130,
  interactive = true,
  altimeter = true,
  maxWidth = "1400px",
  fontFamily = SANS_STACK,
  monoFamily = MONO_STACK,
  logoFont,
  taglineFont,
  headingFont,
  headingTracking = "tracking-tighter",
  linkFont,
  copyrightFont,
  logoSize = "24px",
  logoGap = "6px",
  logoIconHeight = "clamp(20px, 1.25em, 32px)",
  taglineSize = "14px",
  headingSize = "11.5px",
  linkSize = "14px",
  linkGap = "7px",
  copyrightSize = "13px",
  height = "auto",
  sceneMinHeight = "480px",
  className = "",
}) {
  const rootRef = React.useRef(null);
  const sceneRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const altRef = React.useRef(null);
  const altTextRef = React.useRef(null);
  const revealAt = React.useRef(null);
  const [inView, setInView] = React.useState(false);
  const [dark, setDark] = React.useState(true);

  const resolvedColumns = React.useMemo(() => {
    if (columns) return columns;
    return [
      {
        title: "Product",
        links: [
          { label: "Pricing", href: pricingHref },
          { label: "Docs", href: docsHref },
          { label: "Resources", href: resourcesHref },
        ],
      },
      {
        title: "Company",
        links: [
          { label: "About", href: aboutHref },
          { label: "Contact", href: contactHref },
        ],
      },
      {
        title: "Legal",
        links: [
          { label: "Privacy Policy", href: privacyHref },
          { label: "Terms of Service", href: termsHref },
          { label: "Security", href: securityHref },
        ],
      },
    ];
  }, [columns, pricingHref, docsHref, resourcesHref, aboutHref, contactHref, privacyHref, termsHref, securityHref]);

  const base = preset === "auto" ? (dark ? PRESETS.aergoos : PRESETS.aergoos) : PRESETS[preset] || PRESETS.aergoos;
  const colors = {
    ...base,
    ...(palette || {}),
    ...(bgColor ? { paper: bgColor } : {}),
    ...(textColor ? { ink: textColor } : {}),
    ...(mutedColor ? { muted: mutedColor } : {}),
    ...(lineColor ? { line: lineColor } : {}),
    ...(accentColor ? { heart: accentColor } : {}),
    ...(Array.isArray(tonesProp) && tonesProp.length >= 2 ? { tones: tonesProp } : {}),
  };
  const tones = colors.tones && colors.tones.length >= 2 ? colors.tones : base.tones;
  const accent = accentColor || tones[Math.max(1, tones.length - 3)];
  const deep = tones[Math.max(1, tones.length - 2)];
  const layers = Math.max(2, Math.min(9, Math.round(ridges)));

  const opts = React.useRef({ mist, drift, radius, interactive, altimeter });
  React.useEffect(() => {
    opts.current = { mist, drift, radius, interactive, altimeter };
  }, [mist, drift, radius, interactive, altimeter]);

  const key = [seed, layers, pixel, tones.join(",")].join("|");

  React.useEffect(() => {
    if (preset !== "auto") return;
    const read = () => {
      const root = rootRef.current;
      setDark(document.documentElement.classList.contains("dark") || !!(root && root.closest(".dark")));
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, [preset]);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const activate = () => {
      if (revealAt.current === null) {
        revealAt.current = reduced ? -Infinity : performance.now();
      }
      setInView(true);
    };

    let io = null;
    try {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            activate();
            io?.disconnect();
          }
        },
        { threshold: 0, rootMargin: "150px 0px" }
      );
      io.observe(root);
    } catch {
      activate();
    }

    const checkScroll = () => {
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      if (rect.top <= vh + 150) {
        activate();
        window.removeEventListener("scroll", checkScroll);
        io?.disconnect();
      }
    };
    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });

    // Safety fallback: ensure footer is visible after 1.2s on all devices
    const timer = setTimeout(activate, 1200);

    return () => {
      io?.disconnect();
      window.removeEventListener("scroll", checkScroll);
      clearTimeout(timer);
    };
  }, []);

  React.useEffect(() => {
    const root = rootRef.current;
    const scene = sceneRef.current;
    const canvas = canvasRef.current;
    if (!root || !scene || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rawRgb = tones.map((t) => rdfHex(t) || [128, 128, 128]);
    const smoothPal = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      const pos = (i / 255) * Math.max(rawRgb.length - 1, 1);
      const idx = Math.min(Math.max(rawRgb.length - 2, 0), Math.floor(pos));
      const nextIdx = Math.min(rawRgb.length - 1, idx + 1);
      const frac = pos - idx;
      const a = rawRgb[idx];
      const b = rawRgb[nextIdx];
      smoothPal[i] = rdfPack([
        Math.round(a[0] + (b[0] - a[0]) * frac),
        Math.round(a[1] + (b[1] - a[1]) * frac),
        Math.round(a[2] + (b[2] - a[2]) * frac),
      ]);
    }

    let p = 2, cols = 1, rows = 1, margin = 2;
    let img = null, buf = new Uint32Array(0);
    let tops = [], pools = [];
    let colTop = new Float32Array(0), colSlope = new Float32Array(0), colPool = new Float32Array(0);
    let fog = new Float32Array(0), fw = 1, fh = 1, ceil = 0, fadeTo = 1;

    // Pre-allocated typed arrays to eliminate garbage collection inside draw()
    const rev = new Float32Array(layers);
    const k = new Float32Array(layers);
    const toneBase = new Float32Array(layers);
    const fogDepth = new Float32Array(layers);
    for (let i = 0; i < layers; i++) {
      k[i] = i / (layers - 1);
      toneBase[i] = 0.16 + 0.76 * Math.pow(k[i], 1.6);
    }

    let raf = 0, visible = false, awake = false;
    let lastDraw = 0, lastTick = 0;
    let tx = 0, ty = 0, ex = 0, ey = 0;
    let inside = false, clear = 0, pt = 0, pe = 0;
    let windV = 0, windX = 0;
    let altShown = false, altLabel = "";

    const layout = () => {
      const rect = scene.getBoundingClientRect();
      p = Math.max(1, Math.round(pixel));
      const w = rect.width > 0 ? rect.width : (root.clientWidth || window.innerWidth || 360);
      const h = rect.height > 0 ? rect.height : (scene.clientHeight || 420);
      cols = Math.max(8, Math.ceil(w / p));
      rows = Math.max(8, Math.ceil(h / p));
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      img = ctx.createImageData(cols, rows);
      buf = new Uint32Array(img.data.buffer);
      margin = Math.ceil(cols * 0.045) + 3;
      ceil = Math.max(rows * 0.17, 92 / p);
      fadeTo = Math.max(rows * 0.3, 128 / p);
      tops = [];
      pools = [];
      for (let i = 0; i < layers; i++) {
        const t = rdfRidgeline(cols, rows, i, layers, seed, margin);
        for (let x = 0; x < t.length; x++) if (t[x] < ceil) t[x] = ceil - (ceil - t[x]) * 0.2;
        const pool = new Float32Array(t.length);
        for (let x = 0; x < t.length; x++) pool[x] = 0.45 + 1.1 * rdfFbm(((x - margin) / cols) * 4, i * 5.3, seed + 9, 2);
        tops.push(t);
        pools.push(pool);
      }
      colTop = new Float32Array(layers * cols);
      colSlope = new Float32Array(layers * cols);
      colPool = new Float32Array(layers * cols);
      fw = (cols >> 1) + 2;
      fh = (rows >> 1) + 2;
      fog = new Float32Array(fw * fh);
      awake = true;
    };

    const draw = (now) => {
      if (!img) return;
      const o = opts.current;
      const dt = lastTick === 0 ? 16.7 : Math.min(64, now - lastTick);
      lastTick = now;

      const live = o.interactive && !reduced;
      const age = revealAt.current === null ? -1 : now - revealAt.current;

      const ease = 1 - Math.pow(0.82, dt / 16.7);
      const slow = 1 - Math.pow(0.93, dt / 16.7);
      ex += (tx - ex) * ease;
      ey += (ty - ey) * ease;
      clear += ((inside && o.interactive ? 1 : 0) - clear) * slow;
      pe += ((live ? pt : 0) - pe) * slow;
      windV *= Math.pow(0.965, dt / 16.7);
      windX += (windV * dt) / 1000;
      const fogT = (reduced ? 0 : (now / 1000) * 0.045 * Math.max(0, o.drift)) + windX;

      const sx = 9 / cols, sy = 4.4 / rows;
      for (let gy = 0; gy < fh; gy++) {
        const ny = gy * sy;
        for (let gx = 0; gx < fw; gx++) {
          const nx = gx * sx + fogT;
          const warp = rdfNoise(nx * 0.45 - fogT * 0.6, ny * 0.8, 77) * 0.6;
          const v = rdfFbm(nx + warp, ny + warp * 0.4, 31, 3);
          fog[gy * fw + gx] = rdfSmooth(0.3, 0.74, v);
        }
      }

      for (let i = 0; i < layers; i++) {
        rev[i] = age < 0 ? 0 : rdfEase((age - 380 - i * 170) / 1300);
        fogDepth[i] = rows * (0.08 + 0.42 * k[i]);
        const rise = (1 - rev[i]) * rows * 0.09;
        const shift = Math.round(pe * (0.25 + k[i]) * 0.75 * (margin - 3));
        const t = tops[i];
        const last = t.length - 1;
        for (let x = 0; x < cols; x++) {
          const at = x + margin + shift;
          colTop[i * cols + x] = t[at] + rise;
          colSlope[i * cols + x] = t[Math.min(last, at + 2)] - t[Math.max(0, at - 2)];
          colPool[i * cols + x] = fogDepth[i] * pools[i][at];
        }
      }

      const lift = age < 0 ? 1 : 1 - rdfEase((age - 900) / 1800);
      const mistK = Math.max(0, Math.min(1, o.mist));
      const r = Math.max(1, o.radius / p);
      const r2 = r * r;

      const fadeInv = 1 / Math.max(fadeTo, 1e-4);
      const skyStart = rows * 0.15;
      const skySpanInv = 1 / Math.max(rows * 0.45, 1e-4);
      const hasClear = clear > 0.01;
      const liftBias = lift * 0.55;
      const mistGlow = 0.09 * (1 - lift);

      for (let y = 0; y < rows; y++) {
        let fT = y * fadeInv;
        if (fT > 1) fT = 1;
        const fade = fT * fT * (3 - 2 * fT);
        const frow = (y >> 1) * fw;
        const dyc = (y - ey) * 1.5;
        const dyc2 = dyc * dyc;
        const rowOff = y * cols;

        let skyT = (y - skyStart) * skySpanInv;
        if (skyT < 0) skyT = 0;
        else if (skyT > 1) skyT = 1;
        const skyToneBase = 0.05 * skyT * skyT * (3 - 2 * skyT);

        for (let x = 0; x < cols; x++) {
          let L = -1;
          let cov = 1;
          for (let i = layers - 1; i >= 0; i--) {
            const top = colTop[i * cols + x];
            if (y + 1 > top) {
              L = i;
              cov = y >= top ? 1 : y + 1 - top;
              break;
            }
          }

          const fogVal = fog[frow + (x >> 1)] * mistK;
          let clearAmt = 0;
          if (hasClear) {
            const dx = x - ex;
            const q = (dx * dx + dyc2) / r2;
            if (q < 4) clearAmt = clear * Math.exp(-q);
          }

          let tone;
          if (L >= 0) {
            const kk = k[L];
            const off = L * cols + x;
            let d = y - colTop[off];
            if (d < 0) d = 0;
            const depth = colPool[off];
            let u = d / depth;
            if (u > 1) u = 1;
            const su = u * u * (3 - 2 * u);
            tone = toneBase[L] * (1 - su * (0.88 - 0.45 * kk));
            let sl = colSlope[off] * 0.06;
            if (sl < -0.2) sl = -0.2;
            else if (sl > 0.2) sl = 0.2;
            let u2 = (d * 2) / depth;
            if (u2 > 1) u2 = 1;
            tone += sl * (1 - u2 * u2 * (3 - 2 * u2));
            tone *= rev[L];
            let m = fogVal * (0.95 - 0.5 * kk);
            if (clearAmt > 0) {
              m *= 1 - clearAmt * 0.92;
              tone += clearAmt * 0.16 * rev[L];
            }
            if (tone > 0.93) tone = 0.93;
            m += liftBias;
            if (m > 1) m = 1;
            tone = (tone * (1 - m) + mistGlow * m) * fade;

            // Subpixel anti-aliasing only on the ~1px crest edge
            if (cov < 1) {
              let L2 = -1;
              for (let i = L - 1; i >= 0; i--) {
                if (y + 1 > colTop[i * cols + x]) {
                  L2 = i;
                  break;
                }
              }
              let backTone;
              if (L2 >= 0) {
                const kk2 = k[L2];
                const off2 = L2 * cols + x;
                let d2 = y - colTop[off2];
                if (d2 < 0) d2 = 0;
                const depth2 = colPool[off2];
                let bu = d2 / depth2;
                if (bu > 1) bu = 1;
                backTone = toneBase[L2] * (1 - bu * bu * (3 - 2 * bu) * (0.88 - 0.45 * kk2));
                let sl2 = colSlope[off2] * 0.06;
                if (sl2 < -0.2) sl2 = -0.2;
                else if (sl2 > 0.2) sl2 = 0.2;
                let bu2 = (d2 * 2) / depth2;
                if (bu2 > 1) bu2 = 1;
                backTone += sl2 * (1 - bu2 * bu2 * (3 - 2 * bu2));
                backTone *= rev[L2];
                let m2 = fogVal * (0.95 - 0.5 * kk2);
                if (clearAmt > 0) {
                  m2 *= 1 - clearAmt * 0.92;
                  backTone += clearAmt * 0.16 * rev[L2];
                }
                if (backTone > 0.93) backTone = 0.93;
                m2 += liftBias;
                if (m2 > 1) m2 = 1;
                backTone = (backTone * (1 - m2) + mistGlow * m2) * fade;
              } else {
                let m2 = fogVal * 0.3;
                if (clearAmt > 0) m2 *= 1 - clearAmt * 0.92;
                m2 += liftBias;
                if (m2 > 1) m2 = 1;
                backTone = (skyToneBase * (1 - m2) + mistGlow * m2) * fade;
              }
              tone = backTone + (tone - backTone) * cov;
            }
          } else {
            let m = fogVal * 0.3;
            if (clearAmt > 0) m *= 1 - clearAmt * 0.92;
            m += liftBias;
            if (m > 1) m = 1;
            tone = (skyToneBase * (1 - m) + mistGlow * m) * fade;
          }

          const idx = tone <= 0 ? 0 : tone >= 1 ? 255 : (tone * 255 + 0.5) | 0;
          buf[rowOff + x] = smoothPal[idx];
        }
      }
      ctx.putImageData(img, 0, 0);

      const alt = altRef.current;
      const label = altTextRef.current;
      let show = false;
      if (alt && label && o.altimeter && inside && age > 1600) {
        const x = Math.max(0, Math.min(cols - 1, Math.round(ex)));
        for (let i = layers - 1; i >= 0; i--) {
          const crest = colTop[i * cols + x];
          if (ey >= crest - 6) {
            show = true;
            alt.style.transform = `translate(${(x * p).toFixed(1)}px,${(crest * p).toFixed(1)}px)`;
            const text = `${rdfElevation(crest, rows, i, layers).toLocaleString("en-US")} m`;
            if (text !== altLabel) {
              altLabel = text;
              label.textContent = text;
            }
            break;
          }
        }
      }
      if (alt && show !== altShown) {
        altShown = show;
        alt.style.opacity = show ? "1" : "0";
      }

      const settling =
        Math.abs(tx - ex) + Math.abs(ty - ey) > 0.05 ||
        Math.abs((inside && o.interactive ? 1 : 0) - clear) > 0.005 ||
        Math.abs((live ? pt : 0) - pe) > 0.001 ||
        Math.abs(windV) > 0.002;
      awake = (age >= 0 && age < 3400) || age < 0 || settling || (!reduced && o.drift > 0);
    };

    const busy = () => {
      const age = revealAt.current === null ? -1 : performance.now() - revealAt.current;
      return (age >= 0 && age < 3400) || inside || Math.abs(windV) > 0.002 || Math.abs(pt - pe) > 0.001;
    };

    const loop = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      if (revealAt.current === null) {
        raf = requestAnimationFrame(loop);
        return;
      }
      // Cap frame rate: ~30fps when interacting/revealing, ~20fps on slow ambient drift
      const isBusy = busy();
      const minInterval = isBusy ? 32 : 50;
      if (now - lastDraw >= minInterval) {
        draw(now);
        lastDraw = now;
      }
      if (awake) raf = requestAnimationFrame(loop);
    };

    const wake = () => {
      awake = true;
      if (!raf && visible) raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      const o = opts.current;
      if (!o.interactive && !o.altimeter) return;
      const b = root.getBoundingClientRect();
      pt = b.width > 0 ? ((e.clientX - b.left) / b.width) * 2 - 1 : 0;
      const s = scene.getBoundingClientRect();
      const lx = (e.clientX - s.left) / p;
      const ly = (e.clientY - s.top) / p;
      const was = inside;
      inside = lx >= 0 && ly >= 0 && lx < cols && ly < rows;
      tx = lx;
      ty = ly;
      if (inside && !was) {
        ex = tx;
        ey = ty;
      }
      wake();
    };

    const onLeave = () => {
      pt = 0;
      inside = false;
      wake();
    };

    const onDown = (e) => {
      if (!opts.current.interactive || reduced || !inside) return;
      if (e.target?.closest?.("a,button")) return;
      windV += tx < cols / 2 ? 1.4 : -1.4;
      wake();
    };

    layout();
    wake();

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointerup", onLeave);
    root.addEventListener("pointercancel", onLeave);

    const onWindowResize = () => {
      layout();
      wake();
    };
    window.addEventListener("resize", onWindowResize, { passive: true });
    window.addEventListener("orientationchange", onWindowResize, { passive: true });

    const ro = new ResizeObserver(() => {
      layout();
      wake();
    });
    ro.observe(scene);

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (visible) {
        lastTick = 0;
        wake();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0] ? entries[0].isIntersecting : false;
        if (visible) {
          lastTick = 0;
          wake();
        } else {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: "150px" }
    );
    io.observe(root);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onWindowResize);
      window.removeEventListener("orientationchange", onWindowResize);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointerup", onLeave);
      root.removeEventListener("pointercancel", onLeave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const year = new Date().getFullYear();
  const line = copyright ?? `© ${year} ${name}. All rights reserved.`;

  return (
    <footer
      ref={rootRef}
      className={`rdf-root${inView ? " rdf-in" : ""}${className ? " " + className : ""}`}
      style={{
        minHeight: height,
        backgroundColor: colors.paper?.startsWith("#") ? colors.paper : "#" + colors.paper,
        "--rdf-scene-min": sceneMinHeight,
        "--rdf-paper": colors.paper?.startsWith("#") ? colors.paper : "#" + colors.paper,
        "--rdf-ink": colors.ink?.startsWith("#") ? colors.ink : "#" + colors.ink,
        "--rdf-muted": colors.muted,
        "--rdf-line": colors.line,
        "--rdf-heart": colors.heart,
        "--rdf-deep": deep,
        "--rdf-accent": accent,
        ...(headingColor ? { "--rdf-heading-color": headingColor } : {}),
        ...(hoverColor ? { "--rdf-hover-color": hoverColor } : {}),
        "--rdf-n": resolvedColumns.length,
        "--rdf-max": maxWidth,
        "--rdf-sans": resolveFont(fontFamily, SANS_STACK),
        "--rdf-mono": resolveFont(monoFamily, MONO_STACK),
        "--rdf-logo-font": resolveFont(logoFont, "var(--rdf-sans)"),
        "--rdf-logo-size": logoSize,
        "--rdf-logo-gap": logoGap,
        "--rdf-logo-icon-h": logoIconHeight,
        "--rdf-tag-font": resolveFont(taglineFont, "var(--rdf-sans)"),
        "--rdf-tag-size": taglineSize,
        "--rdf-heading-font": resolveFont(headingFont, "var(--rdf-mono)"),
        "--rdf-heading-size": headingSize,
        "--rdf-heading-tracking": resolveTracking(headingTracking, "-0.05em"),
        "--rdf-link-font": resolveFont(linkFont, "var(--rdf-sans)"),
        "--rdf-link-size": linkSize,
        "--rdf-link-gap": linkGap,
        "--rdf-copy-font": resolveFont(copyrightFont, "var(--rdf-sans)"),
        "--rdf-copy-size": copyrightSize,
      }}
    >
      <style>{RDF_CSS}</style>
      <div className="rdf-container">
        <div className="rdf-top">
          <div className="rdf-brand">
            <Link className="rdf-logo rdf-r" style={{ "--d": 140 }} href={brandHref || "/"}>
              {typeof logo === "string" ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={logo} alt={name || "logo"} className="rdf-logo-icon" />
              ) : (
                logo ?? <RidgeMark />
              )}
              <span>{name}</span>
            </Link>
            {tagline !== "" ? (
              <p className="rdf-tag rdf-r" style={{ "--d": 230 }}>
                {tagline ?? "AI support agent platform trained on your knowledge — accurate, secure, and always up to date."}
              </p>
            ) : null}
          </div>
          {resolvedColumns.map((col, ci) => (
            <nav className="rdf-col" key={col.title} aria-label={col.title}>
              <h3 className="rdf-r" style={{ "--d": 260 + ci * 110 }}>{col.title}</h3>
              <ul>
                {col.links.map((l, li) => (
                  <li key={l.label} className="rdf-r" style={{ "--d": 330 + ci * 110 + li * 55 }}>
                    <Link className="rdf-link" href={l.href || "#"}>
                      {l.label}
                      {l.badge ? <span className="rdf-badge">{l.badge}</span> : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="rdf-bar rdf-r" style={{ "--d": 1250 }}>
          <p>{line}</p>
        </div>
      </div>
      <div ref={sceneRef} className="rdf-scene">
        <canvas ref={canvasRef} aria-hidden="true" />
        <div ref={altRef} className="rdf-alt" aria-hidden="true">
          <b />
          <i />
          <span ref={altTextRef} />
        </div>
      </div>
    </footer>
  );
}

function RidgeMark() {
  return (
    <svg className="rdf-mark" viewBox="0 0 30 21" aria-hidden="true">
      <path fill="currentColor" d="M0 21 L10.5 3 L16 12.2 L20.5 6.5 L30 21 Z" />
      <rect className="rdf-mist-a" x="-2" y="12.6" width="19" height="1.7" />
      <rect className="rdf-mist-b" x="13" y="16.4" width="19" height="1.7" />
    </svg>
  );
}
