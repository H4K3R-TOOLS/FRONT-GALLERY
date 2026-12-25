"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, MessageSquare, X, Play, ArrowUpRight, Crown } from 'lucide-react';
import { AnimatedModal } from '@/components/ui/MotionPrimitives';

interface BotMascotProps {
    size?: number;
    isHovered?: boolean;
    isOpen?: boolean;
    waveAuto?: boolean;
}

function SpynoxBotMascot({ size = 48, isHovered = false, isOpen = false, waveAuto = true }: BotMascotProps) {
    const gradId = waveAuto ? 'spynoxBotHelmetMain' : 'spynoxBotHelmetMini';
    const visorGradId = waveAuto ? 'spynoxBotVisorMain' : 'spynoxBotVisorMini';
    const active = isHovered || isOpen;

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 80 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="overflow-visible select-none"
            aria-hidden="true"
        >
            <defs>
                <linearGradient id={gradId} x1="18" y1="20" x2="62" y2="62" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#27272a" />
                    <stop offset="55%" stopColor="#18181b" />
                    <stop offset="100%" stopColor="#09090b" />
                </linearGradient>
                <linearGradient id={visorGradId} x1="25" y1="28" x2="55" y2="52" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#0a0d0b" />
                    <stop offset="100%" stopColor="#050507" />
                </linearGradient>
            </defs>

            {/* Antenna Stem */}
            <line x1="40" y1="20" x2="40" y2="11" stroke="#52525b" strokeWidth="2.8" strokeLinecap="round" />

            {/* Antenna Beacon */}
            <motion.circle
                cx="40"
                cy="9"
                r="3.8"
                fill="#22c55e"
                animate={{
                    scale: active ? [1, 1.35, 1] : [1, 1.18, 1],
                    opacity: [0.85, 1, 0.85],
                }}
                transition={{ duration: active ? 1.2 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
            />
            <circle cx="40" cy="9" r="6.5" fill="#22c55e" opacity="0.18" />

            {/* Left Ear Pod */}
            <rect x="13.5" y="34" width="6" height="14" rx="3" fill="#18181b" stroke="#3f3f46" strokeWidth="1.5" />
            <rect x="15" y="38.5" width="3" height="5" rx="1.5" fill="#22c55e" opacity="0.7" />

            {/* Right Ear Pod */}
            <rect x="60.5" y="34" width="6" height="14" rx="3" fill="#18181b" stroke="#3f3f46" strokeWidth="1.5" />
            <rect x="62" y="38.5" width="3" height="5" rx="1.5" fill="#22c55e" opacity="0.7" />

            {/* Left Static Little Arm */}
            <g>
                <rect x="12" y="54" width="8.5" height="13" rx="4.25" transform="rotate(14 16 58)" fill="#18181b" stroke="#3f3f46" strokeWidth="1.5" />
            </g>

            {/* Right Waving Arm (waves automatically + immediately on hover) */}
            <motion.g
                style={{ originX: '62px', originY: '50px' }}
                animate={
                    active
                        ? { rotate: [0, -34, 16, -30, 14, 0] }
                        : waveAuto
                            ? { rotate: [0, -32, 14, -28, 12, 0] }
                            : { rotate: 0 }
                }
                transition={
                    active
                        ? { duration: 1.05, ease: 'easeInOut' }
                        : waveAuto
                            ? { duration: 1.15, repeat: Infinity, repeatDelay: 4.5, ease: 'easeInOut' }
                            : { duration: 0.2 }
                }
            >
                {/* Arm segment */}
                <rect x="57.5" y="47" width="8.5" height="15" rx="4.25" transform="rotate(-38 62 50)" fill="#27272a" stroke="#52525b" strokeWidth="1.5" />
                {/* Hand wave tip */}
                <circle cx="67.5" cy="40.5" r="4.5" fill="#18181b" stroke={active ? '#22c55e' : '#3f3f46'} strokeWidth="1.5" />
                <circle cx="67.5" cy="40.5" r="1.9" fill="#22c55e" />
            </motion.g>

            {/* Torso / Collar */}
            <path
                d="M27 59.5C27 56.5 32.8 54 40 54C47.2 54 53 56.5 53 59.5V65C53 67.8 50.8 70 48 70H32C29.2 70 27 67.8 27 65V59.5Z"
                fill={`url(#${gradId})`}
                stroke="#3f3f46"
                strokeWidth="1.6"
            />
            {/* Chest indicator */}
            <rect x="35" y="61" width="10" height="3.2" rx="1.6" fill="#22c55e" opacity="0.85" />

            {/* Robot Helmet / Head */}
            <rect
                x="19"
                y="21"
                width="42"
                height="34"
                rx="13"
                fill={`url(#${gradId})`}
                stroke="#52525b"
                strokeWidth="1.8"
            />

            {/* Soft top sheen */}
            <path d="M27 25.5C31 23.2 49 23.2 53 25.5" stroke="rgba(255,255,255,0.16)" strokeWidth="1.6" strokeLinecap="round" />

            {/* Dark Screen Visor */}
            <rect x="24.5" y="27.5" width="31" height="20.5" rx="8" fill={`url(#${visorGradId})`} stroke="#27272a" strokeWidth="1.2" />

            {/* Blinking Left LED Eye */}
            <motion.rect
                x="31.5"
                y="33.5"
                width="5.2"
                height="7.5"
                rx="2.6"
                fill={active ? '#4ade80' : '#22c55e'}
                style={{ originX: '34.1px', originY: '37.25px' }}
                animate={{ scaleY: [1, 1, 0.08, 1, 1] }}
                transition={{ duration: 4, repeat: Infinity, times: [0, 0.44, 0.48, 0.52, 1], ease: 'easeInOut' }}
            />

            {/* Blinking Right LED Eye */}
            <motion.rect
                x="43.3"
                y="33.5"
                width="5.2"
                height="7.5"
                rx="2.6"
                fill={active ? '#4ade80' : '#22c55e'}
                style={{ originX: '45.9px', originY: '37.25px' }}
                animate={{ scaleY: [1, 1, 0.08, 1, 1] }}
                transition={{ duration: 4, repeat: Infinity, times: [0, 0.44, 0.48, 0.52, 1], ease: 'easeInOut' }}
            />

            {/* Subtle Visor Smile Arc on Hover/Open */}
            <motion.path
                d="M36 44C38.4 46 41.6 46 44 44"
                stroke="#f97316"
                strokeWidth="1.7"
                strokeLinecap="round"
                fill="none"
                animate={{ opacity: active ? 0.95 : 0.35, scaleX: active ? 1.15 : 0.85 }}
                style={{ originX: '40px', originY: '44.5px' }}
                transition={{ duration: 0.22 }}
            />
        </svg>
    );
}

export default function WhatsAppButton() {
    const [isOpen, setIsOpen] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [showVideo, setShowVideo] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const phoneNumber = "923460257488";
    const message = "Hello, I need help with Spynox.";
    const directUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    const groupUrl = "https://chat.whatsapp.com/ENYbijMl8q99ZagqPCTaA5?s=cl&p=a&iam=2";
    const tutorialVideoId = "yk9hTwzmV2A";

    useEffect(() => {
        if (!isOpen) return;
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsOpen(false);
        };
        const handleOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        window.addEventListener('keydown', handleKey);
        document.addEventListener('mousedown', handleOutside);
        return () => {
            window.removeEventListener('keydown', handleKey);
            document.removeEventListener('mousedown', handleOutside);
        };
    }, [isOpen]);

    return (
        <>
            <div ref={containerRef} className="fixed bottom-5 right-4 sm:bottom-7 sm:right-7 z-[120] flex items-end gap-2.5">
                {/* Smooth GPU-composited Quick Action Popover */}
                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.96 }}
                            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            className="fixed bottom-[88px] left-4 right-4 sm:absolute sm:left-auto sm:right-0 sm:bottom-[76px] sm:w-[320px] rounded-2xl bg-[#111114] border border-zinc-800/90 shadow-[0_24px_70px_rgba(0,0,0,0.92)] overflow-hidden origin-bottom-right"
                        >
                            {/* Header */}
                            <div className="px-4 py-3 border-b border-zinc-800/80 bg-[#0c0c0f] flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-9 h-9 rounded-xl border border-zinc-800 bg-[#18181b] flex items-center justify-center shrink-0 overflow-hidden">
                                        <SpynoxBotMascot size={32} isOpen={true} waveAuto={false} />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <h3 className="font-display text-sm font-bold text-zinc-100 leading-tight">Spynox Support</h3>
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                        </div>
                                        <p className="text-[10px] font-mono text-zinc-500 truncate">Help, community &amp; guides</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    className="w-7 h-7 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                    aria-label="Close support menu"
                                >
                                    <X size={14} />
                                </button>
                            </div>

                            {/* Action Rows */}
                            <div className="p-2 space-y-1">
                                <a
                                    href={directUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#18181b]/70 hover:bg-zinc-800/80 border border-zinc-800/70 hover:border-emerald-500/35 transition-colors group"
                                >
                                    <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                                        <MessageSquare size={15} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-xs font-semibold text-zinc-100 group-hover:text-emerald-300 transition-colors">
                                            Direct Support
                                        </div>
                                        <div className="text-[10px] font-mono text-zinc-500 truncate">
                                            1-on-1 chat &amp; plan activation
                                        </div>
                                    </div>
                                    <ArrowUpRight size={14} className="text-zinc-600 group-hover:text-emerald-400 shrink-0 transition-colors" />
                                </a>

                                <a
                                    href={groupUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#18181b]/70 hover:bg-zinc-800/80 border border-zinc-800/70 hover:border-sky-500/35 transition-colors group"
                                >
                                    <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
                                        <Users size={15} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-xs font-semibold text-zinc-100 group-hover:text-sky-300 transition-colors">
                                            Join Community Group
                                        </div>
                                        <div className="text-[10px] font-mono text-zinc-500 truncate">
                                            APK updates, tips &amp; group chat
                                        </div>
                                    </div>
                                    <ArrowUpRight size={14} className="text-zinc-600 group-hover:text-sky-400 shrink-0 transition-colors" />
                                </a>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsOpen(false);
                                        setShowVideo(true);
                                    }}
                                    className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-[#18181b]/70 hover:bg-zinc-800/80 border border-zinc-800/70 hover:border-orange-500/35 transition-colors text-left cursor-pointer group"
                                >
                                    <div className="w-9 h-9 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 flex items-center justify-center shrink-0">
                                        <Play size={14} className="ml-0.5 fill-orange-400" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-xs font-semibold text-zinc-100 group-hover:text-orange-300 transition-colors">
                                            How to Use Guide
                                        </div>
                                        <div className="text-[10px] font-mono text-zinc-500 truncate">
                                            3-min setup &amp; control video
                                        </div>
                                    </div>
                                    <ArrowUpRight size={14} className="text-zinc-600 group-hover:text-orange-400 shrink-0 transition-colors" />
                                </button>

                                <Link
                                    href="/plans"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#18181b]/70 hover:bg-zinc-800/80 border border-zinc-800/70 hover:border-amber-500/35 transition-colors group"
                                >
                                    <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                                        <Crown size={14} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-xs font-semibold text-zinc-100 group-hover:text-amber-300 transition-colors">
                                            Plans &amp; Upgrades
                                        </div>
                                        <div className="text-[10px] font-mono text-zinc-500 truncate">
                                            Compare Free, Premium &amp; Enterprise
                                        </div>
                                    </div>
                                    <ArrowUpRight size={14} className="text-zinc-600 group-hover:text-amber-400 shrink-0 transition-colors" />
                                </Link>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Desktop Mini Speech-Bubble Tooltip on Hover */}
                <AnimatePresence>
                    {!isOpen && isHovered && (
                        <motion.div
                            initial={{ opacity: 0, x: 8 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 6 }}
                            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            className="hidden sm:flex items-center gap-2 mb-3 px-3 py-1.5 rounded-full bg-[#111114] border border-zinc-700/80 shadow-[0_8px_24px_rgba(0,0,0,0.75)] pointer-events-none whitespace-nowrap"
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span className="text-xs font-medium text-zinc-100">Hi! Need help?</span>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Animated Waving Bot Floating Trigger */}
                <motion.button
                    type="button"
                    onClick={() => setIsOpen(v => !v)}
                    onHoverStart={() => setIsHovered(true)}
                    onHoverEnd={() => setIsHovered(false)}
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                    whileTap={{ scale: 0.94 }}
                    className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#111114] border flex items-center justify-center cursor-pointer shadow-[0_12px_36px_rgba(0,0,0,0.85)] transition-colors duration-200 ${
                        isOpen
                            ? 'border-emerald-500/70 bg-[#141916]'
                            : 'border-zinc-700/80 hover:border-emerald-500/60'
                    }`}
                    title="Spynox Support & Community"
                    aria-label="Spynox Support & Community"
                    aria-expanded={isOpen}
                >
                    <SpynoxBotMascot size={50} isHovered={isHovered} isOpen={isOpen} waveAuto={true} />
                    <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-[#09090b]" />
                </motion.button>
            </div>

            {/* Standalone Tutorial Video Modal */}
            <AnimatedModal
                isOpen={showVideo}
                onClose={() => setShowVideo(false)}
                usePortal
                zIndex="z-[650]"
                backdropClassName="bg-black/85"
                className="relative w-full max-w-3xl bg-[#111114] border border-zinc-800 rounded-2xl overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.98)]"
            >
                <div className="px-5 py-3.5 border-b border-zinc-800/80 flex items-center justify-between bg-[#0c0c0f]">
                    <div className="flex items-center gap-2.5">
                        <Play size={14} className="text-orange-400 fill-orange-400" />
                        <h3 className="font-display text-sm font-bold text-zinc-100">How to Use Spynox</h3>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowVideo(false)}
                        className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-100 flex items-center justify-center cursor-pointer transition-colors"
                        aria-label="Close tutorial video"
                    >
                        <X size={15} />
                    </button>
                </div>
                <div className="aspect-video w-full bg-black">
                    {showVideo && (
                        <iframe
                            src={`https://www.youtube.com/embed/${tutorialVideoId}?autoplay=1&rel=0`}
                            title="Spynox Tutorial"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full border-0"
                        />
                    )}
                </div>
            </AnimatedModal>
        </>
    );
}
