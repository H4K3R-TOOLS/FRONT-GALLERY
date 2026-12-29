"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, MessageSquare, X, Play, ArrowUpRight, Crown,
    Maximize2, Minimize2, ArrowLeft, Film, Clock
} from 'lucide-react';
import { AnimatedModal } from '@/components/ui/MotionPrimitives';
import { TUTORIAL_GUIDES, TutorialGuide } from '@/lib/tutorialGuides';

import type { LottieProps } from 'lottie-react';

const Lottie = dynamic<LottieProps>(
    () => import('lottie-react').then((mod) => ({ default: mod.Lottie })),
    { ssr: false }
);

const GUIDE_ACCENT_STYLES: Record<TutorialGuide['accent'], { pod: string; icon: string; badge: string }> = {
    orange: { pod: 'bg-orange-500/12 border-orange-500/30', icon: 'text-orange-400', badge: 'text-orange-300 bg-orange-500/12 border-orange-500/25' },
    amber: { pod: 'bg-amber-500/12 border-amber-500/30', icon: 'text-amber-400', badge: 'text-amber-300 bg-amber-500/12 border-amber-500/25' },
    emerald: { pod: 'bg-emerald-500/12 border-emerald-500/30', icon: 'text-emerald-400', badge: 'text-emerald-300 bg-emerald-500/12 border-emerald-500/25' },
    sky: { pod: 'bg-sky-500/12 border-sky-500/30', icon: 'text-sky-400', badge: 'text-sky-300 bg-sky-500/12 border-sky-500/25' },
    purple: { pod: 'bg-purple-500/12 border-purple-500/30', icon: 'text-purple-400', badge: 'text-purple-300 bg-purple-500/12 border-purple-500/25' },
    rose: { pod: 'bg-rose-500/12 border-rose-500/30', icon: 'text-rose-400', badge: 'text-rose-300 bg-rose-500/12 border-rose-500/25' },
};

export default function WhatsAppButton() {
    const { data: session } = useSession();
    const [isOpen, setIsOpen] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [showVideo, setShowVideo] = useState(false);
    const [activeGuide, setActiveGuide] = useState<TutorialGuide | null>(null);
    const [isLibraryExpanded, setIsLibraryExpanded] = useState(false);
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
        setActiveGuide(null);
        setIsLibraryExpanded(false);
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
                                            setActiveGuide(null);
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
            <AnimatedModal
                isOpen={showVideo}
                onClose={closeLibrary}
                usePortal
                zIndex="z-[650]"
                backdropClassName="bg-black/85 backdrop-blur-md"
                className={`relative w-full ${
                    isLibraryExpanded ? 'max-w-6xl' : 'max-w-3xl'
                } max-h-[90dvh] flex flex-col bg-[#13151b] border border-white/10 rounded-3xl overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.96)] transition-all duration-200`}
            >
                {/* Header */}
                <div className="px-4 sm:px-5 py-3.5 border-b border-white/[0.07] bg-[#13151b] flex items-center justify-between gap-3 shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                        {activeGuide && (
                            <button
                                type="button"
                                onClick={() => setActiveGuide(null)}
                                className="w-8 h-8 rounded-xl bg-[#1a1d26] hover:bg-[#232734] border border-white/10 text-white/75 hover:text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                                title="Back to all guides"
                                aria-label="Back to all guides"
                            >
                                <ArrowLeft size={14} />
                            </button>
                        )}
                        <div className="w-9 h-9 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0">
                            <Film size={16} />
                        </div>
                        <div className="min-w-0">
                            <h3
                                className="font-display text-sm sm:text-base font-extrabold !text-white truncate"
                                style={{ color: '#ffffff' }}
                            >
                                {activeGuide ? activeGuide.title : 'How to Use Spynox'}
                            </h3>
                            <p className="text-[10px] font-mono uppercase tracking-wider text-orange-400/90 truncate">
                                {activeGuide
                                    ? `${activeGuide.duration} · HD Walkthrough`
                                    : `${TUTORIAL_GUIDES.length} Video Guides · Tap any to play`}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                        <button
                            type="button"
                            onClick={() => setIsLibraryExpanded(v => !v)}
                            className="w-8 h-8 rounded-xl bg-[#1a1d26] hover:bg-[#232734] border border-white/10 text-white/70 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                            title={isLibraryExpanded ? 'Shrink modal' : 'Enlarge modal'}
                            aria-label={isLibraryExpanded ? 'Shrink modal' : 'Enlarge modal'}
                        >
                            {isLibraryExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                        </button>
                        <button
                            type="button"
                            onClick={closeLibrary}
                            className="w-8 h-8 rounded-full bg-[#1b1f29] hover:bg-[#242937] border border-white/10 text-white/70 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                            aria-label="Close video guides"
                        >
                            <X size={14} />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 custom-scrollbar">
                    {activeGuide ? (
                        <div className={`grid gap-4 ${isLibraryExpanded ? 'lg:grid-cols-12' : 'grid-cols-1'}`}>
                            {/* Active Video Player */}
                            <div className={isLibraryExpanded ? 'lg:col-span-8 space-y-2.5' : 'space-y-2.5'}>
                                <div className="rounded-2xl overflow-hidden bg-black border border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
                                    <video
                                        key={activeGuide.id}
                                        src={activeGuide.src}
                                        controls
                                        autoPlay
                                        playsInline
                                        preload="metadata"
                                        className={`w-full ${
                                            isLibraryExpanded ? 'max-h-[68vh]' : 'max-h-[48vh]'
                                        } object-contain bg-black`}
                                    />
                                </div>
                                <div className="px-1 flex items-center justify-between gap-2">
                                    <p className="text-xs text-white/70 truncate">{activeGuide.subtitle}</p>
                                    <span className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[10px] font-mono text-white/60 shrink-0 flex items-center gap-1">
                                        <Clock size={10} /> {activeGuide.duration}
                                    </span>
                                </div>
                            </div>

                            {/* All Guides Quick Switcher */}
                            <div className={`${isLibraryExpanded ? 'lg:col-span-4' : ''} space-y-2`}>
                                <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-white/45 px-1">
                                    All Guides ({TUTORIAL_GUIDES.length})
                                </div>
                                <div className={`p-2 rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_10px_rgba(0,0,0,0.8)] space-y-1.5 ${
                                    isLibraryExpanded ? 'max-h-[64vh] overflow-y-auto custom-scrollbar' : 'grid grid-cols-1 sm:grid-cols-2 gap-1.5 space-y-0'
                                }`}>
                                    {TUTORIAL_GUIDES.map((g) => {
                                        const isCurrent = g.id === activeGuide.id;
                                        const st = GUIDE_ACCENT_STYLES[g.accent];
                                        return (
                                            <button
                                                key={g.id}
                                                type="button"
                                                onClick={() => setActiveGuide(g)}
                                                className={`w-full flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                                                    isCurrent
                                                        ? 'bg-orange-500/15 border-orange-500/45'
                                                        : 'bg-[#161922] hover:bg-[#1e2230] border-white/[0.06]'
                                                }`}
                                            >
                                                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${st.pod}`}>
                                                    <Play size={11} className={`ml-0.5 fill-current ${st.icon}`} />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className={`text-xs font-bold truncate ${isCurrent ? 'text-orange-200' : 'text-white'}`}>
                                                        {g.title}
                                                    </div>
                                                    <div className="text-[10px] font-mono text-white/45">{g.duration}</div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* Full Video Guide List */
                        <div className="p-2.5 sm:p-3 rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_10px_rgba(0,0,0,0.8)] grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {TUTORIAL_GUIDES.map((g, idx) => {
                                const st = GUIDE_ACCENT_STYLES[g.accent];
                                return (
                                    <button
                                        key={g.id}
                                        type="button"
                                        onClick={() => setActiveGuide(g)}
                                        className="w-full flex items-center gap-3 p-3 rounded-2xl bg-[#161922] hover:bg-[#1d212e] border border-white/[0.07] hover:border-orange-500/40 text-left transition-all cursor-pointer group active:scale-[0.99]"
                                    >
                                        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${st.pod}`}>
                                            <Play size={14} className={`ml-0.5 fill-current ${st.icon}`} />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-[10px] font-mono text-white/35 shrink-0">
                                                    {String(idx + 1).padStart(2, '0')}
                                                </span>
                                                <span className="text-xs font-extrabold text-white group-hover:text-orange-300 truncate transition-colors">
                                                    {g.title}
                                                </span>
                                            </div>
                                            <p className="text-[10px] text-white/45 truncate mt-0.5">
                                                {g.subtitle}
                                            </p>
                                        </div>
                                        <span className={`px-2 py-0.5 rounded-md border text-[9px] font-mono font-bold shrink-0 ${st.badge}`}>
                                            {g.duration}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </AnimatedModal>
        </>
    );
}
