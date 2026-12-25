"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, MessageSquare, X, Play, ArrowUpRight, Crown } from 'lucide-react';
import { AnimatedModal } from '@/components/ui/MotionPrimitives';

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
    const tutorialVideoId = "yk9hTwzmV2A";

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

    return (
        <>
            <div ref={containerRef} className="fixed bottom-3 right-2.5 sm:bottom-5 sm:right-5 z-[120] flex items-end gap-1.5">
                {/* Smooth GPU-composited Quick Action Popover */}
                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.96 }}
                            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            className="fixed bottom-[106px] left-4 right-4 sm:absolute sm:left-auto sm:right-0 sm:bottom-[108px] sm:w-[320px] rounded-2xl bg-[#111114] border border-zinc-800/90 shadow-[0_24px_70px_rgba(0,0,0,0.92)] overflow-hidden origin-bottom-right"
                        >
                            {/* Header */}
                            <div className="px-4 py-3 border-b border-zinc-800/80 bg-[#0c0c0f] flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-9 h-10 flex items-center justify-center shrink-0 overflow-hidden">
                                        {animationData ? (
                                            <Lottie
                                                src={animationData}
                                                loop
                                                autoplay
                                                className="w-full h-full"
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
                            className="hidden sm:flex items-center gap-2 mb-9 px-3 py-1.5 rounded-full bg-[#111114]/95 border border-zinc-700/80 shadow-[0_8px_24px_rgba(0,0,0,0.75)] pointer-events-none whitespace-nowrap"
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span className="text-xs font-medium text-zinc-100">Hi! Need help?</span>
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
                    title="Spynox Support & Community"
                    aria-label="Spynox Support & Community"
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
