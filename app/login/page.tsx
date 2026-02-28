'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signIn } from '@/lib/auth'
import { ModernLoader } from '../components/ModernLoader'

// ─── Shared SVG Definitions and Gradients ──────────────────────────────────────────
const SvgDefs = () => (
  <svg width="0" height="0" style={{ position: "absolute", overflow: "hidden" }}>
    <defs>
      <linearGradient id="gBlue" x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor="#88deff" />
        <stop offset="50%" stopColor="#2fa0f0" />
        <stop offset="100%" stopColor="#0e50c0" />
      </linearGradient>
      <linearGradient id="gSide" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#4ab8f8" />
        <stop offset="100%" stopColor="#0840a8" />
      </linearGradient>
      <linearGradient id="gTop" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#a8eaff" />
        <stop offset="100%" stopColor="#50c0f8" />
      </linearGradient>
      <linearGradient id="gGear" x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stopColor="#80d8ff" />
        <stop offset="45%" stopColor="#2898ec" />
        <stop offset="100%" stopColor="#0a44b0" />
      </linearGradient>
      <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="5" stdDeviation="9" floodColor="#0d50cc" floodOpacity="0.55" />
      </filter>
      <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3.5" />
      </filter>
    </defs>
  </svg>
)

// ─── SVG Blob Components ───────────────────────────────────────────────────────────
const BlobBarChart = () => (
  <svg viewBox="0 0 120 120" fill="none" style={{ overflow: "visible", width: "100%", height: "100%" }}>
    <ellipse cx="60" cy="112" rx="46" ry="7" fill="rgba(8,40,130,0.28)" filter="url(#soft)" />
    <rect x="14" y="42" width="22" height="62" rx="3" fill="url(#gBlue)" filter="url(#glow)" />
    <path d="M14 42 L22 34 L44 34 L36 42 Z" fill="url(#gTop)" />
    <path d="M36 42 L44 34 L44 96 L36 104 Z" fill="url(#gSide)" opacity="0.85" />
    <rect x="16" y="44" width="6" height="20" rx="2" fill="rgba(255,255,255,0.22)" />
    <rect x="42" y="60" width="22" height="44" rx="3" fill="url(#gBlue)" filter="url(#glow)" />
    <path d="M42 60 L50 52 L72 52 L64 60 Z" fill="url(#gTop)" />
    <path d="M64 60 L72 52 L72 96 L64 104 Z" fill="url(#gSide)" opacity="0.85" />
    <rect x="44" y="62" width="6" height="16" rx="2" fill="rgba(255,255,255,0.22)" />
    <rect x="70" y="75" width="22" height="29" rx="3" fill="url(#gBlue)" filter="url(#glow)" />
    <path d="M70 75 L78 67 L100 67 L92 75 Z" fill="url(#gTop)" />
    <path d="M92 75 L100 67 L100 96 L92 104 Z" fill="url(#gSide)" opacity="0.85" />
    <rect x="72" y="77" width="6" height="10" rx="2" fill="rgba(255,255,255,0.22)" />
    <path d="M25 52 L53 70 L81 78" stroke="rgba(255,255,255,0.70)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    <circle cx="25" cy="52" r="3.5" fill="white" opacity="0.85" />
    <circle cx="53" cy="70" r="3.5" fill="white" opacity="0.85" />
    <circle cx="81" cy="78" r="3.5" fill="white" opacity="0.85" />
  </svg>
)

const BlobGear = () => (
  <svg viewBox="0 0 125 125" fill="none" style={{ overflow: "visible", width: "100%", height: "100%" }}>
    <ellipse cx="62" cy="116" rx="40" ry="6" fill="rgba(8,40,130,0.28)" filter="url(#soft)" />
    <path d="M62 18 L68 10 L74 18 L83 15 L85 25 L95 26 L93 36 L102 41 L97 50 L104 58 L96 64 L100 74 L90 77 L89 87 L79 86 L74 96 L64 92 L56 98 L50 90 L40 92 L38 82 L28 79 L30 69 L22 62 L29 54 L24 45 L33 40 L33 30 L43 30 L47 20 L57 23 Z" fill="url(#gGear)" filter="url(#glow)" opacity="0.95" />
    <circle cx="63" cy="53" r="18" fill="rgba(8,30,90,0.50)" />
    <circle cx="63" cy="53" r="15" fill="url(#gSide)" opacity="0.55" />
    <circle cx="63" cy="53" r="15" fill="none" stroke="rgba(255,255,255,0.20)" strokeWidth="2" />
    <path d="M38 28 Q50 18 66 18" stroke="rgba(255,255,255,0.30)" strokeWidth="4" strokeLinecap="round" fill="none" />
    <ellipse cx="44" cy="32" rx="8" ry="5" fill="rgba(255,255,255,0.18)" transform="rotate(-35 44 32)" />
  </svg>
)

const BlobDatabase = () => (
  <svg viewBox="0 0 140 120" fill="none" style={{ overflow: "visible", width: "100%", height: "100%" }}>
    <ellipse cx="70" cy="116" rx="50" ry="7" fill="rgba(8,40,130,0.28)" filter="url(#soft)" />
    <rect x="18" y="74" width="104" height="32" rx="4" fill="url(#gBlue)" filter="url(#glow)" />
    <ellipse cx="70" cy="74" rx="52" ry="13" fill="url(#gTop)" />
    <ellipse cx="70" cy="106" rx="52" ry="13" fill="url(#gSide)" opacity="0.6" />
    <rect x="20" y="79" width="16" height="22" rx="3" fill="rgba(255,255,255,0.14)" />
    <line x1="35" y1="84" x2="105" y2="84" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
    <line x1="35" y1="91" x2="105" y2="91" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
    <line x1="35" y1="98" x2="105" y2="98" stroke="rgba(255,255,255,0.10)" strokeWidth="1.5" />
    <rect x="24" y="46" width="92" height="30" rx="4" fill="url(#gBlue)" filter="url(#glow)" opacity="0.95" />
    <ellipse cx="70" cy="46" rx="46" ry="11" fill="url(#gTop)" />
    <ellipse cx="70" cy="76" rx="46" ry="11" fill="url(#gSide)" opacity="0.50" />
    <rect x="26" y="50" width="14" height="20" rx="3" fill="rgba(255,255,255,0.14)" />
    <line x1="42" y1="55" x2="100" y2="55" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
    <line x1="42" y1="62" x2="100" y2="62" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
    <rect x="30" y="22" width="80" height="26" rx="4" fill="url(#gBlue)" filter="url(#glow)" opacity="0.90" />
    <ellipse cx="70" cy="22" rx="40" ry="10" fill="url(#gTop)" />
    <ellipse cx="70" cy="48" rx="40" ry="10" fill="url(#gSide)" opacity="0.45" />
    <rect x="32" y="26" width="12" height="17" rx="3" fill="rgba(255,255,255,0.14)" />
    <line x1="46" y1="30" x2="96" y2="30" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
    <line x1="46" y1="37" x2="96" y2="37" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
  </svg>
)

const BlobDocument = () => (
  <svg viewBox="0 0 85 105" fill="none" style={{ overflow: "visible", width: "100%", height: "100%" }}>
    <ellipse cx="42" cy="100" rx="30" ry="5" fill="rgba(8,40,130,0.28)" filter="url(#soft)" />
    <path d="M56 4 L68 4 L68 88 L6 88 L6 4 L50 4 L56 10 Z" fill="url(#gBlue)" filter="url(#glow)" opacity="0.93" />
    <path d="M50 4 L50 10 L56 10 Z" fill="url(#gTop)" opacity="0.9" />
    <path d="M50 4 L56 4 L56 10 Z" fill="url(#gSide)" opacity="0.5" />
    <rect x="8" y="6" width="7" height="80" rx="2" fill="rgba(255,255,255,0.13)" />
    <rect x="14" y="18" width="38" height="4" rx="2" fill="rgba(255,255,255,0.55)" />
    <rect x="14" y="27" width="28" height="3" rx="1.5" fill="rgba(255,255,255,0.30)" />
    <rect x="14" y="38" width="46" height="2.5" rx="1.2" fill="rgba(255,255,255,0.22)" />
    <rect x="14" y="44" width="46" height="2.5" rx="1.2" fill="rgba(255,255,255,0.16)" />
    <rect x="14" y="50" width="46" height="2.5" rx="1.2" fill="rgba(255,255,255,0.12)" />
    <rect x="14" y="56" width="46" height="2.5" rx="1.2" fill="rgba(255,255,255,0.10)" />
    <line x1="14" y1="65" x2="60" y2="65" stroke="rgba(255,255,255,0.30)" strokeWidth="1.2" />
    <rect x="28" y="70" width="32" height="5" rx="2.5" fill="rgba(255,255,255,0.50)" />
    <circle cx="52" cy="78" r="7" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.8" strokeDasharray="3 2" />
    <path d="M48 78 L51 81 L56 75" stroke="rgba(255,255,255,0.70)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
)

const BlobPieChart = () => (
  <svg viewBox="0 0 88 88" fill="none" style={{ overflow: "visible", width: "100%", height: "100%" }}>
    <ellipse cx="44" cy="82" rx="30" ry="6" fill="rgba(8,40,130,0.28)" filter="url(#soft)" />
    <ellipse cx="44" cy="52" rx="34" ry="11" fill="rgba(5,30,100,0.40)" filter="url(#soft)" />
    <ellipse cx="44" cy="50" rx="34" ry="11" fill="url(#gSide)" opacity="0.55" />
    <path d="M44 18 L78 18 A34 34 0 0 1 61 50 Z" fill="url(#gTop)" opacity="0.95" />
    <path d="M44 18 L61 50 A34 34 0 0 1 18 36 Z" fill="url(#gBlue)" opacity="0.90" filter="url(#glow)" />
    <path d="M44 18 L18 36 A34 34 0 0 1 78 18 Z" fill="url(#gGear)" opacity="0.85" />
    <circle cx="44" cy="32" r="12" fill="rgba(8,28,85,0.55)" />
    <circle cx="44" cy="32" r="10" fill="url(#gSide)" opacity="0.40" />
    <ellipse cx="44" cy="18" rx="34" ry="11" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
    <path d="M32 16 Q42 10 56 14" stroke="rgba(255,255,255,0.35)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
  </svg>
)

const BlobWorkflow = () => (
  <svg viewBox="0 0 115 78" fill="none" style={{ overflow: "visible", width: "100%", height: "100%" }}>
    <line x1="28" y1="24" x2="56" y2="24" stroke="rgba(180,230,255,0.55)" strokeWidth="2.5" strokeLinecap="round" />
    <polygon points="56,20 64,24 56,28" fill="rgba(180,230,255,0.65)" />
    <line x1="72" y1="24" x2="96" y2="24" stroke="rgba(180,230,255,0.55)" strokeWidth="2.5" strokeLinecap="round" />
    <polygon points="96,20 104,24 96,28" fill="rgba(180,230,255,0.65)" />
    <line x1="68" y1="36" x2="68" y2="56" stroke="rgba(180,230,255,0.45)" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 3" />
    <rect x="4" y="12" width="24" height="18" rx="9" fill="url(#gBlue)" filter="url(#glow)" />
    <rect x="4" y="12" width="24" height="18" rx="9" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" />
    <polygon points="13,16 13,26 22,21" fill="rgba(255,255,255,0.75)" />
    <path d="M68 6 L82 21 L68 36 L54 21 Z" fill="url(#gGear)" filter="url(#glow)" opacity="0.95" />
    <path d="M68 6 L82 21 L68 36 L54 21 Z" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" />
    <circle cx="68" cy="21" r="5" fill="rgba(255,255,255,0.22)" />
    <circle cx="108" cy="24" r="10" fill="url(#gTop)" filter="url(#glow)" opacity="0.92" />
    <circle cx="108" cy="24" r="10" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" />
    <path d="M103 24 L106 27 L113 19" stroke="rgba(255,255,255,0.80)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <rect x="56" y="56" width="24" height="16" rx="4" fill="url(#gBlue)" filter="url(#glow)" opacity="0.88" />
    <rect x="56" y="56" width="24" height="16" rx="4" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
    <line x1="60" y1="61" x2="76" y2="61" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
    <line x1="60" y1="65" x2="72" y2="65" stroke="rgba(255,255,255,0.30)" strokeWidth="1.2" />
  </svg>
)

const EyeOpenIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="15" height="15">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)

const EyeOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="15" height="15">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
)

const LogoIcon = () => (
  <svg width="34" height="34" viewBox="0 0 34 34" fill="none">
    <rect width="34" height="34" rx="8" fill="rgba(255,255,255,0.15)" />
    <rect x="6" y="20" width="5" height="9" rx="1.5" fill="rgba(255,255,255,0.90)" />
    <rect x="13" y="14" width="5" height="15" rx="1.5" fill="rgba(255,255,255,0.75)" />
    <rect x="20" y="10" width="5" height="19" rx="1.5" fill="rgba(255,255,255,0.60)" />
    <path d="M8 20 L15 14 L22 10" stroke="rgba(255,255,255,0.60)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
  </svg>
)

const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  .pwf-body {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Nunito', sans-serif;
    overflow: hidden;
    position: relative;
    background:
      radial-gradient(ellipse 70% 55% at 82% 8%,  #b0dfff 0%, transparent 52%),
      radial-gradient(ellipse 55% 50% at 10% 88%, #9cd5ff 0%, transparent 55%),
      radial-gradient(ellipse 100% 90% at 50% 50%, #55bcf8 0%, #1e9af0 60%, #1877d0 100%);
  }
  .pwf-bg-circle-tr {
    position: fixed; pointer-events: none; z-index: 0;
    width: 360px; height: 360px; top: -115px; right: -95px;
    background: radial-gradient(circle, rgba(255,255,255,0.40) 0%, rgba(255,255,255,0.05) 70%);
    border-radius: 50%;
  }
  .pwf-bg-circle-bl {
    position: fixed; pointer-events: none; z-index: 0;
    width: 230px; height: 230px; bottom: -65px; left: -65px;
    background: radial-gradient(circle, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.05) 70%);
    border-radius: 50%;
  }
  .pwf-bg-ring-ml {
    position: fixed; pointer-events: none; z-index: 0;
    width: 150px; height: 150px; top: 36%; left: 3.5%;
    border: 20px solid rgba(255,255,255,0.18);
    border-radius: 50%;
  }
  .pwf-scene {
    position: relative; z-index: 1;
    width: min(900px, 96vw); min-height: 370px;
    display: flex; align-items: center; justify-content: center;
    padding: 52px 44px; overflow: hidden;
    background: rgba(8, 30, 90, 0.20);
    border-radius: 32px; border: 1px solid rgba(255,255,255,0.16);
    backdrop-filter: blur(1px); -webkit-backdrop-filter: blur(1px);
    box-shadow: 0 30px 80px rgba(4,18,65,0.38), inset 0 1px 0 rgba(255,255,255,0.14);
    animation: pwfSceneIn 0.65s cubic-bezier(0.22,1,0.36,1) both;
  }
  @keyframes pwfSceneIn {
    from { opacity: 0; transform: scale(0.96) translateY(30px); }
    to   { opacity: 1; transform: scale(1) translateY(0); }
  }
  .pwf-blob { position: absolute; pointer-events: none; }
  .pwf-blob-chart { left: 22px; top: 50%; transform: translateY(-50%); width: 120px; height: 120px; }
  .pwf-blob-gear  { right: 18px; top: 50%; transform: translateY(-50%); width: 125px; height: 125px; }
  .pwf-blob-db    { left: -10px; bottom: -18px; width: 140px; height: 120px; }
  .pwf-blob-doc   { right: -8px; bottom: -14px; width: 105px; height: 128px; }
  .pwf-blob-pie   { left: 130px; top: -5px; width: 88px; height: 88px; opacity: 0.75; }
  .pwf-blob-flow  { right: 110px; top: 8px; width: 115px; height: 78px; opacity: 0.80; }
  @keyframes pwfFloatA { 0%,100% { transform: translateY(-50%) translateX(0px) rotate(0deg); } 50% { transform: translateY(-50%) translateX(6px) rotate(3deg); } }
  @keyframes pwfFloatB { 0%,100% { transform: translateY(-50%) translateX(0px) rotate(0deg); } 50% { transform: translateY(-50%) translateX(-5px) rotate(-2deg); } }
  @keyframes pwfFloatC { 0%,100% { transform: translateX(0px) translateY(0px); } 50% { transform: translateX(4px) translateY(-6px); } }
  @keyframes pwfFloatD { 0%,100% { transform: translateX(0px) translateY(0px); } 50% { transform: translateX(-4px) translateY(-6px); } }
  @keyframes pwfFloatE { 0%,100% { transform: translateX(0px) translateY(0px) rotate(0deg); } 50% { transform: translateX(3px) translateY(5px) rotate(4deg); } }
  @keyframes pwfFloatF { 0%,100% { transform: translateX(0px) translateY(0px); } 50% { transform: translateX(-4px) translateY(3px); } }
  .pwf-blob-chart { animation: pwfFloatA 5.5s ease-in-out infinite; }
  .pwf-blob-gear  { animation: pwfFloatB 6.2s ease-in-out infinite; }
  .pwf-blob-db    { animation: pwfFloatC 5.0s ease-in-out infinite; }
  .pwf-blob-doc   { animation: pwfFloatD 6.8s ease-in-out infinite; }
  .pwf-blob-pie   { animation: pwfFloatE 4.8s ease-in-out infinite; }
  .pwf-blob-flow  { animation: pwfFloatF 7.0s ease-in-out infinite; }
  .pwf-glass {
    position: relative; z-index: 10; width: 290px; flex-shrink: 0;
    background: rgba(255,255,255,0.08);
    backdrop-filter: blur(24px) saturate(1.7) brightness(1.08);
    -webkit-backdrop-filter: blur(24px) saturate(1.7) brightness(1.08);
    border: 1px solid rgba(255,255,255,0.38);
    border-radius: 22px; padding: 34px 28px 28px;
    box-shadow: 0 8px 42px rgba(0,18,80,0.28), inset 0 1.5px 0 rgba(255,255,255,0.45), inset 1px 0 0 rgba(255,255,255,0.18), inset 0 -1px 0 rgba(255,255,255,0.06);
    animation: pwfGlassIn 0.88s 0.15s cubic-bezier(0.22,1,0.36,1) both;
  }
  .pwf-glass::before { content: ''; position: absolute; inset: 0; border-radius: 22px; background: linear-gradient(132deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.06) 35%, transparent 65%); pointer-events: none; }
  .pwf-glass::after { content: ''; position: absolute; inset: 0; border-radius: 22px; background: linear-gradient(316deg, rgba(0,20,85,0.14) 0%, transparent 55%); pointer-events: none; }
  @keyframes pwfGlassIn { from { opacity: 0; transform: scale(0.91) translateY(16px); } to { opacity: 1; transform: scale(1) translateY(0); } }
  .pwf-logo-row { display: flex; align-items: center; gap: 9px; margin-bottom: 18px; }
  .pwf-logo-text { display: flex; flex-direction: column; line-height: 1; }
  .pwf-logo-name { font-size: 17px; font-weight: 900; color: #fff; letter-spacing: -0.3px; }
  .pwf-logo-sub { font-size: 9px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.55); margin-top: 1px; }
  .pwf-heading { font-size: 26px; font-weight: 900; color: #fff; letter-spacing: -0.5px; line-height: 1.05; margin-bottom: 20px; text-shadow: 0 2px 16px rgba(0,25,100,0.22); }
  .pwf-field { margin-bottom: 13px; }
  .pwf-label { display: block; font-size: 11.5px; font-weight: 800; color: rgba(255,255,255,0.82); margin-bottom: 5px; letter-spacing: 0.04em; }
  .pwf-input {
    width: 100%; padding: 10px 14px;
    font-family: 'Nunito', sans-serif; font-size: 13px; font-weight: 600; font-size: 16px; /* Prevents zoom on mobile */
    color: #fff; outline: none; background: rgba(255,255,255,0.14);
    border: 1px solid rgba(255,255,255,0.28); border-radius: 11px;
    backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
    transition: background 0.22s, border-color 0.22s, box-shadow 0.22s;
  }
  .pwf-input::placeholder { color: rgba(255,255,255,0.38); font-weight: 600; }
  .pwf-input:focus { background: rgba(255,255,255,0.22); border-color: rgba(255,255,255,0.62); box-shadow: 0 0 0 3px rgba(255,255,255,0.11), inset 0 1px 2px rgba(0,0,0,0.06); }
  .pwf-pw-wrap { position: relative; }
  .pwf-pw-wrap .pwf-input { padding-right: 38px; }
  .pwf-eye-btn { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: rgba(255,255,255,0.48); padding: 0; display: flex; align-items: center; transition: color 0.18s; }
  .pwf-eye-btn:hover { color: rgba(255,255,255,0.95); }
  .pwf-forgot { display: inline-block; margin-top: 5px; font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.55); text-decoration: none; transition: color 0.18s; }
  .pwf-forgot:hover { color: #fff; }
  .pwf-btn-signin {
    display: block; width: 100%; margin-top: 20px; padding: 12px;
    font-family: 'Nunito', sans-serif; font-size: 15px; font-weight: 900;
    letter-spacing: 0.04em; color: #fff; border: none; border-radius: 13px;
    cursor: pointer; position: relative; overflow: hidden;
    background: linear-gradient(160deg, #0c2460 0%, #071540 100%);
    box-shadow: 0 4px 22px rgba(4,14,60,0.55), inset 0 1px 0 rgba(255,255,255,0.12);
    transition: transform 0.15s, box-shadow 0.2s, background 0.2s;
  }
  .pwf-btn-signin::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 48%; background: linear-gradient(to bottom, rgba(255,255,255,0.10), transparent); border-radius: 13px 13px 0 0; pointer-events: none; }
  .pwf-btn-signin:hover { background: linear-gradient(160deg, #122d7a 0%, #0a1f55 100%); transform: translateY(-2px); box-shadow: 0 8px 30px rgba(4,14,60,0.65), inset 0 1px 0 rgba(255,255,255,0.14); }
  .pwf-btn-signin:active { transform: translateY(0); }
  .pwf-btn-signin:disabled { opacity: 0.70; cursor: not-allowed; transform: none; }
  .pwf-register { margin-top: 18px; text-align: center; font-size: 11.5px; font-weight: 600; color: rgba(255,255,255,0.48); }
  .pwf-register a { color: rgba(255,255,255,0.90); font-weight: 800; text-decoration: none; border-bottom: 1.5px solid rgba(255,255,255,0.32); padding-bottom: 1px; transition: color 0.18s, border-color 0.18s; }
  .pwf-register a:hover { color: #fff; border-color: #fff; }
`

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const [email, setEmail] = useState<string>("")
  const [password, setPassword] = useState<string>("")
  const [loading, setLoading] = useState<boolean>(false)
  const router = useRouter()

  const handleLogin = async (e?: any) => {
    if (e) e.preventDefault()
    if (loading) return
    setLoading(true)
    try {
      const { error } = await signIn(email, password)
      if (error) {
        alert(error.message) // Using simple alert to avoid complex UI refactoring
        return
      }
      router.push('/dashboard')
    } catch (err: any) {
      alert(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>{globalStyles}</style>
      <div className="pwf-body">
        <SvgDefs />
        <div className="pwf-bg-circle-tr" />
        <div className="pwf-bg-circle-bl" />
        <div className="pwf-bg-ring-ml" />
        <div className="pwf-scene">
          <div className="pwf-blob pwf-blob-chart"><BlobBarChart /></div>
          <div className="pwf-blob pwf-blob-gear"><BlobGear /></div>
          <div className="pwf-blob pwf-blob-db"><BlobDatabase /></div>
          <div className="pwf-blob pwf-blob-doc"><BlobDocument /></div>
          <div className="pwf-blob pwf-blob-pie"><BlobPieChart /></div>
          <div className="pwf-blob pwf-blob-flow"><BlobWorkflow /></div>
          {loading && <ModernLoader label="Authenticating..." />}

          <div className="pwf-glass">
            <div className="pwf-logo-row">
              <LogoIcon />
              <div className="pwf-logo-text">
                <span className="pwf-logo-name">ParWahFin</span>
                <span className="pwf-logo-sub">Enterprise Suite</span>
              </div>
            </div>
            <div className="pwf-heading">Sign In</div>
            <form onSubmit={handleLogin}>
              <div className="pwf-field">
                <label className="pwf-label" htmlFor="pwf-email">Work Email</label>
                <input id="pwf-email" className="pwf-input" type="email" placeholder="you@company.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleLogin(e)} required />
              </div>
              <div className="pwf-field">
                <label className="pwf-label" htmlFor="pwf-password">Password</label>
                <div className="pwf-pw-wrap">
                  <input id="pwf-password" className="pwf-input" type={showPassword ? "text" : "password"} placeholder="••••••••" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleLogin(e)} required />
                  <button className="pwf-eye-btn" type="button" aria-label="Toggle password visibility" onClick={() => setShowPassword((prev) => !prev)}>
                    {showPassword ? <EyeOffIcon /> : <EyeOpenIcon />}
                  </button>
                </div>
                <a href="#" className="pwf-forgot">Forgot Password?</a>
              </div>
              <button className="pwf-btn-signin" type="submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>
            <div className="pwf-register">
              New to ParWahFin? <a href="#">Request access</a>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
