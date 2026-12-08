"use client";
// Original vector artwork for SIP THEORY: the takeaway cup and every ingredient.
// Drawn in SVG so every edge is clean "alpha" with no halos, and each piece animates independently.
import { useId, type ReactElement } from "react";
import type { Flavour, IngredientType } from "@/lib/data";

const r2 = (n: number) => Math.round(n * 100) / 100; // avoid SSR/client float drift
const useSafeId = () => "u" + useId().replace(/[^a-zA-Z0-9]/g, "");

// Deterministic condensation droplets (same on server and client).
const DROPS = Array.from({ length: 22 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12345.678;
  const fx = a - Math.floor(a);
  const fy = b - Math.floor(b);
  const y = 130 + fy * 240;
  const half = 92 - ((y - 106) / 286) * 34; // body narrows towards the base
  return { x: r2(120 + (fx * 2 - 1) * (half - 10)), y: r2(y), r: r2(1.6 + ((i * 7) % 5) * 0.55) };
});

// Seamless wave edge from x=0 to x=480 (period 120) so a -120px loop never jumps.
const waveFwd = (y: number, a: number) => `Q30 ${y - a} 60 ${y} ` + Array.from({ length: 7 }, (_, i) => `T${120 + i * 60} ${y}`).join(" ");
const waveBack = (y: number, a: number) => `Q450 ${y + a} 420 ${y} ` + Array.from({ length: 7 }, (_, i) => `T${360 - i * 60} ${y}`).join(" ");
const BUBBLES = Array.from({ length: 12 }, (_, i) => ({ x: 64 + ((i * 41) % 112), r: 1.5 + (i % 3), d: 3 + (i % 5) * 0.7, delay: (i * 0.53) % 4 }));

export function Cup({ flavour, className, live = false }: { flavour: Flavour; className?: string; live?: boolean }) {
  const id = useSafeId();
  const [deep, mid, light] = flavour.colors;
  const body = "M24 106 L52 384 Q54 392 63 392 L177 392 Q186 392 188 384 L216 106 Z";
  return (
    <svg viewBox="0 0 240 400" className={className} role="img" aria-label={`${flavour.name} takeaway cup`}>
      <defs>
        <clipPath id={`${id}c`}><path d={body} /></clipPath>
        <linearGradient id={`${id}deep`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={mid} /><stop offset="1" stopColor={deep} />
        </linearGradient>
        <linearGradient id={`${id}mid`} x1="0" x2="1">
          <stop offset="0" stopColor={mid} /><stop offset="0.5" stopColor={light} stopOpacity="0.85" /><stop offset="1" stopColor={mid} />
        </linearGradient>
        <linearGradient id={`${id}gloss`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" /><stop offset="0.25" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="0.8" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id={`${id}lid`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.5" /><stop offset="1" stopColor="#fff" stopOpacity="0.12" />
        </linearGradient>
        <radialGradient id={`${id}shade`} cx="0.5" cy="0.3" r="0.8">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </radialGradient>
      </defs>

      {/* straw */}
      <g transform="rotate(9 150 60)">
        <rect x="140" y="-6" width="16" height="250" rx="7" fill={light} opacity="0.95" />
        <rect x="140" y="-6" width="5" height="250" rx="2.5" fill="#fff" opacity="0.6" />
        <rect x="150" y="-6" width="4" height="250" fill={deep} opacity="0.25" />
      </g>

      {/* liquid layers, clipped to the clear cup */}
      <g clipPath={`url(#${id}c)`}>
        <rect x="0" y="100" width="240" height="300" fill={`url(#${id}deep)`} />
        {/* wave layers are 480 wide and slide left forever when `live` */}
        <path className={live ? "wave wave-c" : undefined} d={`M0 196 ${waveFwd(196, 9)} V400 H0 Z`} fill={deep} opacity="0.55" />
        <path className={live ? "wave wave-b" : undefined} d={`M0 152 ${waveFwd(152, 8)} L480 230 ${waveBack(230, 8)} Z`} fill={`url(#${id}mid)`} opacity="0.9" />
        <path className={live ? "wave wave-a" : undefined} d={`M0 100 L0 138 ${waveFwd(138, 7)} L480 100 Z`} fill={light} />
        {live && BUBBLES.map((b, i) => (
          <circle key={`b${i}`} className="bub" cx={b.x} cy="384" r={b.r} fill="#fff" style={{ animationDuration: `${b.d}s`, animationDelay: `${b.delay}s` }} />
        ))}
        {/* drink texture: tiny bubbles / pulp */}
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={i} cx={40 + ((i * 37) % 160)} cy={250 + ((i * 53) % 130)} r={1.5 + (i % 3)} fill={light} opacity="0.28" />
        ))}
        {/* ice cubes */}
        {[[60, 150, -14], [118, 170, 10], [160, 140, 24], [84, 206, 32], [150, 214, -6]].map(([x, y, r], i) => (
          <g key={i} transform={`rotate(${r} ${x + 18} ${y + 18})`}>
            <rect x={x} y={y} width="36" height="36" rx="7" fill="#fff" opacity="0.22" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.5" />
            <path d={`M${x + 6} ${y + 9} h14`} stroke="#fff" strokeOpacity="0.8" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ))}
        <rect x="0" y="100" width="240" height="300" fill={`url(#${id}shade)`} />
      </g>
      {/* travelling studio light across the plastic */}
      {live && (
        <g clipPath={`url(#${id}c)`}>
          <g transform="skewX(-18)"><rect className="sweep" x="-60" y="90" width="46" height="320" fill="#fff" opacity="0.28" /></g>
        </g>
      )}

      {/* clear plastic body */}
      <path d={body} fill={`url(#${id}gloss)`} stroke="#fff" strokeOpacity="0.55" strokeWidth="2" />
      <path d="M40 120 L64 370" stroke="#fff" strokeOpacity="0.55" strokeWidth="6" strokeLinecap="round" />
      <path d="M200 124 L184 360" stroke="#fff" strokeOpacity="0.18" strokeWidth="3" strokeLinecap="round" />

      {/* condensation */}
      {DROPS.map((d, i) => (
        <g key={i}>
          <ellipse cx={d.x} cy={d.y} rx={d.r} ry={r2(d.r * 1.35)} fill="#fff" opacity="0.38" />
          <circle cx={r2(d.x - d.r * 0.35)} cy={r2(d.y - d.r * 0.5)} r={r2(d.r * 0.35)} fill="#fff" opacity="0.9" />
        </g>
      ))}

      {/* consistent green circular brand mark */}
      <g transform="translate(120 286)">
        <circle r="36" fill="#1D6B45" />
        <circle r="30" fill="none" stroke="#EAF4EC" strokeWidth="1.6" />
        <path d="M-9 8 C-16 -6 -2 -16 9 -12 C2 -8 -2 -2 -1 8 Z" fill="#EAF4EC" />
        <path d="M-1 8 C2 -2 8 -6 14 -6 C12 4 6 9 -1 8 Z" fill="#EAF4EC" opacity="0.75" />
        <text y="22" textAnchor="middle" fontSize="6.2" fontWeight="800" letterSpacing="0.4" fill="#EAF4EC" fontFamily="Manrope, sans-serif">SIP THEORY</text>
      </g>

      {/* dome lid + rim */}
      <path d="M22 96 C22 44 218 44 218 96 Z" fill={`url(#${id}lid)`} stroke="#fff" strokeOpacity="0.7" strokeWidth="2" />
      <ellipse cx="120" cy="56" rx="22" ry="7" fill="#fff" opacity="0.35" />
      <path d="M50 78 C70 60 110 56 130 58" stroke="#fff" strokeOpacity="0.7" strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="12" y="92" width="216" height="16" rx="8" fill="#fff" opacity="0.6" />
      <rect x="12" y="92" width="216" height="5" rx="2.5" fill="#fff" opacity="0.8" />
    </svg>
  );
}

type IP = { type: IngredientType; flavour: Flavour; className?: string };

export function Ingredient({ type, flavour, className }: IP) {
  const id = useSafeId();
  const [deep, mid, light] = flavour.colors;
  const g = (stops: [string, string], x2 = 1, y2 = 1) => (
    <linearGradient id={`${id}g`} x1="0" y1="0" x2={x2} y2={y2}>
      <stop offset="0" stopColor={stops[0]} /><stop offset="1" stopColor={stops[1]} />
    </linearGradient>
  );
  const fill = `url(#${id}g)`;
  const hl = (d: string, o = 0.55) => <path d={d} fill="none" stroke="#fff" strokeOpacity={o} strokeWidth="3" strokeLinecap="round" />;

  let art: ReactElement;
  switch (type) {
    case "leaf":
      art = <>{g(flavour.id === "matcha" ? ["#9BC45F", "#2F6A36"] : ["#8FD06A", "#2E7D3A"])}
        <path d="M10 80 C14 36 52 10 92 12 C88 52 56 88 10 80 Z" fill={fill} />
        <path d="M14 78 C38 60 62 38 88 16" stroke="#E9F5D8" strokeOpacity="0.7" strokeWidth="2" fill="none" />
        {[0.3, 0.5, 0.7].map((t) => <path key={t} d={`M${r2(14 + 74 * t)} ${r2(78 - 62 * t)} l${r2(-6 - 10 * t)} -12`} stroke="#E9F5D8" strokeOpacity="0.45" strokeWidth="1.4" />)}</>;
      break;
    case "tropicalLeaf":
      art = <>{g(["#3FA05A", "#145C33"])}
        <path d="M50 96 C10 80 2 40 30 8 C42 28 46 30 50 4 C54 30 58 28 70 8 C98 40 90 80 50 96 Z" fill={fill} />
        <path d="M50 96 V12" stroke="#CFF0D2" strokeOpacity="0.6" strokeWidth="2" />
        {[30, 48, 66].map((y) => <g key={y}><path d={`M50 ${y} L22 ${y - 10}`} stroke="#145C33" strokeWidth="4" /><path d={`M50 ${y} L78 ${y - 10}`} stroke="#145C33" strokeWidth="4" /></g>)}</>;
      break;
    case "powder":
    case "cocoa": {
      const c = type === "cocoa" ? "#6B4430" : mid;
      art = <>{Array.from({ length: 26 }, (_, i) => {
        const a = (i / 26) * Math.PI * 2 * 3.1; const r = 6 + (i % 7) * 5.5;
        return <circle key={i} cx={r2(50 + Math.cos(a) * r)} cy={r2(52 + Math.sin(a) * r * 0.7)} r={r2(4 + (i % 4) * 2.2)} fill={c} opacity={0.18 + (i % 5) * 0.1} />;
      })}<circle cx="50" cy="52" r="15" fill={c} opacity="0.85" /></>;
      break;
    }
    case "milk":
      art = <>{g(["#FFFFFF", "#E4E8EE"])}
        <path d="M14 70 C10 50 30 46 34 30 C38 46 44 40 50 22 C56 42 62 44 68 28 C72 46 90 50 86 70 C80 86 20 86 14 70 Z" fill={fill} />
        <circle cx="34" cy="16" r="5" fill="#fff" /><circle cx="68" cy="14" r="4" fill="#fff" /><circle cx="52" cy="8" r="3" fill="#fff" />
        {hl("M24 70 C32 78 50 80 64 76", 0.9)}</>;
      break;
    case "cream":
      art = <>{g([light, mid])}
        <path d="M18 74 C6 60 20 44 34 48 C30 30 54 22 62 38 C74 28 92 42 82 58 C96 66 86 86 68 82 C56 92 32 90 18 74 Z" fill={fill} />
        <path d="M30 64 C40 52 58 52 66 62 C58 58 44 58 36 68" fill="#fff" opacity="0.6" />
        {hl("M28 50 C34 44 42 44 46 48", 0.7)}</>;
      break;
    case "ice":
      art = <>{g(["#FFFFFF", "#CFE6F2"])}
        <rect x="16" y="16" width="68" height="68" rx="14" fill={fill} opacity="0.55" stroke="#fff" strokeWidth="2.5" />
        <path d="M24 24 L76 24 L66 34 L34 34 Z" fill="#fff" opacity="0.6" />
        <path d="M30 70 C42 62 60 62 72 70" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" fill="none" />
        {hl("M26 30 v18", 0.9)}</>;
      break;
    case "bean":
      art = <>{g(["#8A5636", "#3A2014"])}
        <ellipse cx="50" cy="50" rx="30" ry="40" fill={fill} transform="rotate(-20 50 50)" />
        <path d="M44 14 C30 40 70 60 54 88" stroke="#24120A" strokeWidth="5" fill="none" strokeLinecap="round" />
        {hl("M34 26 C26 38 26 52 30 60", 0.35)}</>;
      break;
    case "caramelCube":
      art = <>
        <path d="M50 12 L86 30 L50 48 L14 30 Z" fill="#F2C27A" />
        <path d="M14 30 L50 48 L50 90 L14 72 Z" fill="#C7843F" />
        <path d="M86 30 L50 48 L50 90 L86 72 Z" fill="#A3632B" />
        <path d="M22 32 L50 18" stroke="#fff" strokeOpacity="0.7" strokeWidth="2.5" strokeLinecap="round" /></>;
      break;
    case "ribbon": {
      const c = flavour.id === "mocha" ? ["#7A4A2F", "#2B160C"] : ["#E9A458", "#9B5A22"];
      art = <>{g(c as [string, string], 1, 0)}
        <path d="M6 70 C26 20 48 92 66 44 S90 18 96 30" stroke={fill} strokeWidth="13" fill="none" strokeLinecap="round" />
        <path d="M10 64 C28 26 46 84 64 40" stroke="#fff" strokeOpacity="0.45" strokeWidth="3" fill="none" strokeLinecap="round" /></>;
      break;
    }
    case "strawberry":
      art = <>{g(["#FF5A6E", "#B3123A"])}
        <path d="M50 94 C20 78 8 46 22 30 C34 18 50 26 50 26 C50 26 66 18 78 30 C92 46 80 78 50 94 Z" fill={fill} />
        {Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={28 + (i * 13) % 46} cy={40 + ((i * 17) % 42)} rx="1.6" ry="2.6" fill="#FFE07A" opacity="0.9" />)}
        <path d="M30 28 L42 18 L50 26 L58 16 L70 28 L58 30 L50 36 L42 30 Z" fill="#3E9A45" />
        <path d="M50 22 V8" stroke="#3E9A45" strokeWidth="4" strokeLinecap="round" />
        {hl("M28 40 C26 50 30 60 36 66", 0.5)}</>;
      break;
    case "mango":
      art = <>{g(["#FFD24A", "#F07A12"])}
        <path d="M18 60 C10 30 40 8 66 16 C92 24 94 60 72 80 C52 98 24 88 18 60 Z" fill={fill} />
        {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={32 + c * 14} y={30 + r * 13} width="11" height="10" rx="3" fill="#FFE07A" opacity="0.55" />))}
        <path d="M66 16 C70 6 82 4 90 8 C84 14 76 18 66 16 Z" fill="#3E9A45" />
        {hl("M24 52 C24 38 34 26 46 22", 0.6)}</>;
      break;
    case "passion":
      art = <>
        <circle cx="50" cy="50" r="40" fill="#5A2A55" />
        <circle cx="50" cy="50" r="33" fill="#F8F0D8" />
        <circle cx="50" cy="50" r="29" fill="#F5B82E" />
        {Array.from({ length: 12 }, (_, i) => { const a = i * 0.52; return <ellipse key={i} cx={r2(50 + Math.cos(a) * (8 + (i % 3) * 6))} cy={r2(50 + Math.sin(a) * (8 + (i % 3) * 6))} rx="3" ry="4" fill="#2A1A10" />; })}
        {hl("M26 36 C30 26 40 20 50 20", 0.5)}</>;
      break;
    case "droplet":
      art = <>{g([light, mid])}
        <path d="M50 8 C62 34 78 50 78 66 C78 84 64 94 50 94 C36 94 22 84 22 66 C22 50 38 34 50 8 Z" fill={fill} opacity="0.92" />
        {hl("M36 62 C36 52 42 44 46 38", 0.85)}</>;
      break;
    case "blueberry":
      art = <>{g(["#6E7BD8", "#262E78"])}
        <circle cx="50" cy="52" r="38" fill={fill} />
        <path d="M50 26 l4 8 l9 -2 l-6 7 l6 7 l-9 -2 l-4 8 l-4 -8 l-9 2 l6 -7 l-6 -7 l9 2 Z" fill="#1A1F52" />
        <ellipse cx="34" cy="40" rx="10" ry="6" fill="#fff" opacity="0.28" transform="rotate(-30 34 40)" /></>;
      break;
    case "lavender":
      art = <>
        <path d="M50 96 C48 70 50 40 54 8" stroke="#6E8F5A" strokeWidth="3" fill="none" />
        {Array.from({ length: 11 }, (_, i) => (
          <ellipse key={i} cx={r2(52 + (i % 2 ? 5 : -5) + i * 0.2)} cy={r2(14 + i * 5.6)} rx="5" ry="7.5" fill={i % 3 ? "#9B7FD4" : "#7A5DBF"} transform={`rotate(${i % 2 ? 25 : -25} ${52 + (i % 2 ? 5 : -5)} ${r2(14 + i * 5.6)})`} />
        ))}</>;
      break;
    case "petal":
      art = <>{g([light, mid])}
        <path d="M50 92 C18 74 14 32 46 10 C52 6 56 8 58 14 C84 38 80 76 50 92 Z" fill={fill} />
        <path d="M50 86 C46 60 48 36 54 16" stroke={deep} strokeOpacity="0.25" strokeWidth="2" fill="none" /></>;
      break;
    case "chocolate":
      art = <>
        <path d="M14 34 L44 14 L88 26 L82 74 L44 90 L12 68 Z" fill="#3B2216" />
        <path d="M14 34 L44 14 L88 26 L52 44 Z" fill="#6A4230" />
        <path d="M52 44 L88 26 L82 74 L44 90 Z" fill="#2A170E" />
        <path d="M22 36 L44 22" stroke="#fff" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" /></>;
      break;
    default:
      art = <circle cx="50" cy="50" r="30" fill={mid} />;
  }
  return <svg viewBox="0 0 100 100" className={className} aria-hidden="true"><defs />{art}</svg>;
}
