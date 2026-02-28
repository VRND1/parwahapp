'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

interface ModernLoaderProps {
    label?: string
}

const compilationSteps = [
    "Initializing modules...",
    "Loading database configurations...",
    "Connecting to Supabase...",
    "Fetching encrypted payload...",
    "Decrypting resources...",
    "Compiling requested assets...",
    "Rendering interface layout...",
    "Optimizing layout shifts...",
]

let globalProgress = 0;
let globalStepIndex = 0;
let activeInstances = 0;
let globalProgressInterval: NodeJS.Timeout | null = null;
let globalStepInterval: NodeJS.Timeout | null = null;
const subscribers = new Set<() => void>();

function startTimers() {
    if (activeInstances === 0) {
        globalProgress = 0;
        globalStepIndex = 0;
        globalProgressInterval = setInterval(() => {
            if (globalProgress >= 95) return;
            const increment = (100 - globalProgress) * 0.15;
            globalProgress = globalProgress + increment;
            subscribers.forEach(s => s());
        }, 200);

        globalStepInterval = setInterval(() => {
            if (Math.random() > 0.3) {
                globalStepIndex = (globalStepIndex + 1) % compilationSteps.length;
                subscribers.forEach(s => s());
            }
        }, 600);
    }
    activeInstances++;
}

function stopTimers() {
    activeInstances--;
    if (activeInstances <= 0) {
        activeInstances = 0;
        if (globalProgressInterval) clearInterval(globalProgressInterval);
        if (globalStepInterval) clearInterval(globalStepInterval);
    }
}

export function ModernLoader({ label }: ModernLoaderProps) {
    const pathname = usePathname();
    const [, forceRender] = useState({});

    useEffect(() => {
        startTimers();
        const update = () => forceRender({});
        subscribers.add(update);

        return () => {
            subscribers.delete(update);
            stopTimers();
        }
    }, [])

    // Dynamic Label parsing
    let dynamicLabel = label;
    if (!dynamicLabel) {
        if (pathname) {
            const pathParts = pathname.split('/').filter(Boolean);
            const section = pathParts[0] || '';
            const formatted = section.charAt(0).toUpperCase() + section.slice(1);
            dynamicLabel = `Loading ${formatted || 'Application'}...`;
        } else {
            dynamicLabel = "Loading configuration...";
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-white/95 backdrop-blur-xl fixed inset-0 z-[100] transition-opacity duration-300">
            <div className="max-w-md w-full p-8 flex flex-col items-center justify-center">
                {/* Animated 3D-like Logo or Icon */}
                <div className="relative w-32 h-32 mb-10">
                    <div className="absolute inset-0 border-[3px] border-indigo-500/20 rounded-full animate-[spin_4s_linear_infinite]" />
                    <div className="absolute inset-2 border-[3px] border-t-indigo-600 border-r-indigo-600 border-b-transparent border-l-transparent rounded-full animate-[spin_2s_ease-in-out_infinite]" />
                    <div className="absolute inset-4 border-[3px] border-t-transparent border-r-transparent border-b-cyan-500 border-l-cyan-500 rounded-full animate-[spin_3s_linear_infinite_reverse]" />
                    <div className="absolute inset-6 border-[3px] border-indigo-400/40 border-t-indigo-600 rounded-full animate-[spin_1.5s_linear_infinite]" />
                    <div className="absolute inset-0 flex items-center justify-center font-bold text-indigo-900 text-xl tracking-wider drop-shadow-sm">
                        {Math.round(globalProgress)}%
                    </div>
                </div>

                {/* Text */}
                <h2 className="text-2xl font-bold text-gray-900 mb-2 tracking-tight flex items-center gap-2">
                    <svg className="w-5 h-5 text-indigo-600 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    {dynamicLabel}
                </h2>
                <div className="text-sm text-gray-500 mb-8 font-medium font-mono min-h-[20px] animate-pulse">
                    &gt; {compilationSteps[globalStepIndex]}
                </div>

                {/* Progress Bar Container */}
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden shadow-inner flex border border-gray-300/50">
                    <div
                        className="h-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-indigo-500 rounded-full transition-all duration-300 flex-shrink-0 relative overflow-hidden"
                        style={{ width: `${globalProgress}%` }}
                    >
                        {/* Shimmer effect over the bar */}
                        <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                    </div>
                </div>
            </div>
            <style jsx>{`
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
        </div>
    )
}
