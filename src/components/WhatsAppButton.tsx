"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, MessageSquare, X, Play, ArrowUpRight, Crown
} from 'lucide-react';
import { GuideLibraryModal } from '@/components/FeatureGuideModal';
import { TUTORIAL_GUIDES } from '@/lib/tutorialGuides';

import type { LottieProps } from 'lottie-react';

const Lottie = dynamic<LottieProps>(
    () => import('lottie-react').then((mod) => ({ default: mod.Lottie })),
    { ssr: false }
);

export default function WhatsAppButton() {
    const { data: session } = useSession();
    const [isOpen, setIsOpen] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [showVideo, setShowVideo] = useState(false);
    const [animationData, setAnimationData] = useState<any>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const phoneNumber = "923460257488";
    const groupUrl = "https://chat.whatsapp.com/ENYbijMl8q99ZagqPCTaA5?s=cl&p=a&iam=2";

    const userEmail = session?.user?.email || '';
    const userUuid = String((session?.user as any)?.uuid || (session?.user as any)?.id || '');
    const userPlan = String((session?.user as any)?.plan || 'basic').toUpperCase();

    const buildSupportMessage = () => {
        const lines = [
            `*Hello SpyNox Support* 👋`,
            ``,
            `I need help with my SpyNox account.`,
        ];
        if (userEmail || userUuid) {
            lines.push(``);
            lines.push(`*Account Details:*`);
            if (userEmail) lines.push(`• *Email:* \`${userEmail}\``);
            lines.push(`• *Current Plan:* *${userPlan}*`);
            if (userUuid) lines.push(`• *User ID:* \`${userUuid}\``);
        }
        lines.push(``);
        lines.push(`*My Issue / Question:*`);
        lines.push(`_Please describe your issue here..._`);
        return lines.join('\n');
    };

    const directUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(buildSupportMessage())}`;

    useEffect(() => {
        let active = true;
        fetch('/animations/ai-robot.json')
            .then(res => (res.ok ? res.json() : null))
            .then(data => {
                if (active && data) setAnimationData(data);
            })
            .catch(() => {});
        return () => { active = false; };
    }, []);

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

    const closeLibrary = () => {
        setShowVideo(false);
    };

    return (
        <>
            <div ref={containerRef} className="fixed bottom-3 right-2.5 sm:bottom-5 sm:right-5 z-[120] flex items-end gap-1.5">
                {/* Sculpted Dark-Obsidian Popover (matches APK Studio & Custom Cloud) */}
                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 12, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.96 }}
                            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                            className="fixed bottom-[104px] left-3 right-3 sm:absolute sm:left-auto sm:right-0 sm:bottom-[108px] sm:w-[340px] rounded-3xl bg-[#13151b] border border-white/10 shadow-[12px_12px_36px_rgba(0,0,0,0.88),-4px_-4px_18px_rgba(255,255,255,0.03)] overflow-hidden origin-bottom-right"
                        >
                            {/* Soft Corner Glow */}
                            <div className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 bg-orange-500/12 rounded-full blur-2xl" />

                            {/* Header */}
                            <div className="relative z-10 px-4 py-3.5 border-b border-white/[0.07] flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 rounded-2xl bg-[#1a1d26] border border-orange-500/30 shadow-[4px_4px_12px_rgba(0,0,0,0.65),inset_1px_1px_2px_rgba(255,255,255,0.08)] flex items-center justify-center shrink-0 overflow-hidden">
                                        {animationData ? (
                                            <Lottie
                                                src={animationData}
                                                loop
                                                autoplay
                                                className="w-9 h-9"
                                            />
                                        ) : (
                                            <img
                                                src="/icons/spynox-bot-wave.webp"
                                                alt="Spynox Assistant"
                                                className="w-9 h-9 object-contain"
                                            />
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <h3
                                                className="font-display text-sm font-extrabold !text-white leading-tight truncate"
                                                style={{ color: '#ffffff' }}
                                            >
                                                Spynox Support
                                            </h3>
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399] shrink-0" />
                                        </div>
                                        <p className="text-[9px] font-mono font-bold uppercase tracking-widest text-orange-400/90 truncate mt-0.5">
                                            Help · Community · Guides
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    className="w-8 h-8 rounded-full bg-[#1b1f29] hover:bg-[#242937] border border-white/10 shadow-[3px_3px_8px_rgba(0,0,0,0.6)] text-white/70 hover:text-white flex items-center justify-center transition-all cursor-pointer shrink-0"
                                    aria-label="Close support menu"
                                >
                                    <X size={14} />
                                </button>
                            </div>

                            {/* Recessed Action Well */}
                            <div className="relative z-10 p-3">
                                <div className="p-2 rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_10px_rgba(0,0,0,0.8)] space-y-1.5">
                                    <a
                                        href={directUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center gap-3 p-2.5 rounded-xl bg-[#161922] hover:bg-[#1d212d] border border-white/[0.07] hover:border-emerald-500/35 transition-all group"
                                    >
                                        <div className="w-9 h-9 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                                            <MessageSquare size={15} />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                                                Direct Support
                                            </div>
                                            <div className="text-[10px] font-mono text-white/45 truncate">
                                                1-on-1 chat &amp; plan activation
                                            </div>
                                        </div>
                                        <ArrowUpRight size={14} className="text-white/30 group-hover:text-emerald-400 shrink-0 transition-colors" />
                                    </a>

                                    <a
                                        href={groupUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center gap-3 p-2.5 rounded-xl bg-[#161922] hover:bg-[#1d212d] border border-white/[0.07] hover:border-sky-500/35 transition-all group"
                                    >
                                        <div className="w-9 h-9 rounded-xl bg-sky-500/12 border border-sky-500/30 text-sky-400 flex items-center justify-center shrink-0">
                                            <Users size={15} />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="text-xs font-bold text-white group-hover:text-sky-300 transition-colors">
                                                Join Community Group
                                            </div>
                                            <div className="text-[10px] font-mono text-white/45 truncate">
                                                APK updates, tips &amp; group chat
                                            </div>
                                        </div>
                                        <ArrowUpRight size={14} className="text-white/30 group-hover:text-sky-400 shrink-0 transition-colors" />
                                    </a>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsOpen(false);
                                            setShowVideo(true);
                                        }}
                                        className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-[#161922] hover:bg-[#1d212d] border border-white/[0.07] hover:border-orange-500/40 transition-all text-left cursor-pointer group"
                                    >
                                        <div className="w-9 h-9 rounded-xl bg-orange-500/12 border border-orange-500/30 text-orange-400 flex items-center justify-center shrink-0">
                                            <Play size={14} className="ml-0.5 fill-orange-400" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-bold text-white group-hover:text-orange-300 transition-colors">
                                                    How to Use Guides
                                                </span>
                                                <span className="px-1.5 py-0.5 rounded-md bg-orange-500/15 border border-orange-500/30 text-[9px] font-mono font-bold text-orange-300 shrink-0">
                                                    {TUTORIAL_GUIDES.length} Videos
                                                </span>
                                            </div>
                                            <div className="text-[10px] font-mono text-white/45 truncate">
                                                Watch full HD step-by-step tutorials
                                            </div>
                                        </div>
                                        <ArrowUpRight size={14} className="text-white/30 group-hover:text-orange-400 shrink-0 transition-colors" />
                                    </button>

                                    <Link
                                        href="/plans"
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center gap-3 p-2.5 rounded-xl bg-[#161922] hover:bg-[#1d212d] border border-white/[0.07] hover:border-amber-500/35 transition-all group"
                                    >
                                        <div className="w-9 h-9 rounded-xl bg-amber-500/12 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                                            <Crown size={14} />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">
                                                Plans &amp; Upgrades
                                            </div>
                                            <div className="text-[10px] font-mono text-white/45 truncate">
                                                Compare Free, Premium &amp; Enterprise
                                            </div>
                                        </div>
                                        <ArrowUpRight size={14} className="text-white/30 group-hover:text-amber-400 shrink-0 transition-colors" />
                                    </Link>
                                </div>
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
                            className="hidden sm:flex items-center gap-2 mb-9 px-3 py-1.5 rounded-full bg-[#13151b]/95 border border-white/12 shadow-[0_8px_24px_rgba(0,0,0,0.75)] pointer-events-none whitespace-nowrap"
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span className="text-xs font-medium text-white">Hi! Need help?</span>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* 100% Transparent Floating Lottie AI Robot Vector Art */}
                <motion.button
                    type="button"
                    onClick={() => setIsOpen(v => !v)}
                    onHoverStart={() => setIsHovered(true)}
                    onHoverEnd={() => setIsHovered(false)}
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.93 }}
                    className="relative w-[68px] h-[90px] sm:w-[78px] sm:h-[104px] bg-transparent border-0 p-0 cursor-pointer select-none focus:outline-none drop-shadow-[0_12px_22px_rgba(0,0,0,0.65)]"
                    title="Spynox Support & Video Guides"
                    aria-label="Spynox Support & Video Guides"
                    aria-expanded={isOpen}
                >
                    {animationData ? (
                        <Lottie
                            src={animationData}
                            loop
                            autoplay
                            className="w-full h-full pointer-events-none"
                        />
                    ) : (
                        <img
                            src="/icons/spynox-bot-wave.webp"
                            alt="Spynox Support Bot"
                            draggable={false}
                            className="w-full h-full object-contain pointer-events-none"
                        />
                    )}
                </motion.button>
            </div>

            {/* ── Interactive How to Use Video Guides Library Modal ── */}
            <GuideLibraryModal
                isOpen={showVideo}
                onClose={closeLibrary}
            />
        </>
    );
}
