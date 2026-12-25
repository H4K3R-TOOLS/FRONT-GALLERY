"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, MessageSquare, X, Play, ArrowUpRight, Crown } from 'lucide-react';
import { AnimatedModal } from '@/components/ui/MotionPrimitives';

export default function WhatsAppButton() {
    const [isOpen, setIsOpen] = useState(false);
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
            <div ref={containerRef} className="fixed bottom-5 right-4 sm:bottom-7 sm:right-7 z-[120]">
                {/* Smooth GPU-composited Quick Action Popover */}
                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.96 }}
                            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                            className="fixed bottom-[86px] left-4 right-4 sm:absolute sm:left-auto sm:right-0 sm:bottom-[72px] sm:w-[320px] rounded-3xl bg-[#0e1015] border border-white/12 shadow-[0_24px_70px_rgba(0,0,0,0.92)] overflow-hidden origin-bottom-right"
                        >
                            {/* Header */}
                            <div className="px-4 py-3.5 border-b border-white/[0.07] bg-white/[0.02] flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-9 h-9 rounded-xl overflow-hidden border border-emerald-500/35 bg-[#131417] shrink-0">
                                        <img src="/icons/icon-whatsapp-orb.webp" alt="Support" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <h3 className="font-display text-sm font-bold text-white leading-tight">Spynox Support</h3>
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                        </div>
                                        <p className="text-[10px] font-mono text-white/45 truncate">Help, community &amp; guides</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false)}
                                    className="w-7 h-7 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-white/55 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                    aria-label="Close support menu"
                                >
                                    <X size={14} />
                                </button>
                            </div>

                            {/* Action Rows */}
                            <div className="p-2.5 space-y-1.5">
                                <a
                                    href={directUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center gap-3 p-3 rounded-2xl bg-[#14171f] hover:bg-[#191d27] border border-white/[0.07] hover:border-emerald-500/40 transition-colors group"
                                >
                                    <div className="w-9 h-9 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                                        <MessageSquare size={16} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                                            Direct Support
                                        </div>
                                        <div className="text-[10px] font-mono text-white/45 truncate">
                                            1-on-1 chat &amp; plan activation
                                        </div>
                                    </div>
                                    <ArrowUpRight size={14} className="text-white/30 group-hover:text-emerald-300 shrink-0" />
                                </a>

                                <a
                                    href={groupUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center gap-3 p-3 rounded-2xl bg-[#14171f] hover:bg-[#191d27] border border-white/[0.07] hover:border-sky-500/40 transition-colors group"
                                >
                                    <div className="w-9 h-9 rounded-xl bg-sky-500/12 border border-sky-500/30 text-sky-400 flex items-center justify-center shrink-0">
                                        <Users size={16} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-xs font-bold text-white group-hover:text-sky-300 transition-colors">
                                            Join Community Group
                                        </div>
                                        <div className="text-[10px] font-mono text-white/45 truncate">
                                            APK updates, tips &amp; group chat
                                        </div>
                                    </div>
                                    <ArrowUpRight size={14} className="text-white/30 group-hover:text-sky-300 shrink-0" />
                                </a>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsOpen(false);
                                        setShowVideo(true);
                                    }}
                                    className="w-full flex items-center gap-3 p-3 rounded-2xl bg-[#14171f] hover:bg-[#191d27] border border-white/[0.07] hover:border-orange-500/40 transition-colors text-left cursor-pointer group"
                                >
                                    <div className="w-9 h-9 rounded-xl bg-orange-500/12 border border-orange-500/30 text-orange-400 flex items-center justify-center shrink-0">
                                        <Play size={15} className="ml-0.5 fill-orange-400" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-xs font-bold text-white group-hover:text-orange-300 transition-colors">
                                            How to Use Guide
                                        </div>
                                        <div className="text-[10px] font-mono text-white/45 truncate">
                                            3-min setup &amp; control video
                                        </div>
                                    </div>
                                    <ArrowUpRight size={14} className="text-white/30 group-hover:text-orange-300 shrink-0" />
                                </button>

                                <Link
                                    href="/plans"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center gap-3 p-3 rounded-2xl bg-[#14171f] hover:bg-[#191d27] border border-white/[0.07] hover:border-amber-500/40 transition-colors group"
                                >
                                    <div className="w-9 h-9 rounded-xl bg-amber-500/12 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                                        <Crown size={15} />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">
                                            Plans &amp; Upgrades
                                        </div>
                                        <div className="text-[10px] font-mono text-white/45 truncate">
                                            Compare Free, Premium &amp; Enterprise
                                        </div>
                                    </div>
                                    <ArrowUpRight size={14} className="text-white/30 group-hover:text-amber-300 shrink-0" />
                                </Link>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Tactile 3D Obsidian + Emerald Floating Orb Button */}
                <button
                    type="button"
                    onClick={() => setIsOpen(v => !v)}
                    className={`relative w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-2xl overflow-hidden bg-[#131417] border transition-transform duration-150 active:scale-95 hover:scale-105 cursor-pointer shadow-[0_12px_34px_rgba(0,0,0,0.8),0_0_22px_rgba(34,197,94,0.22)] ${
                        isOpen ? 'border-emerald-400/70' : 'border-emerald-500/35 hover:border-emerald-400/60'
                    }`}
                    title="Spynox Support & Community"
                    aria-label="Spynox Support & Community"
                    aria-expanded={isOpen}
                >
                    <img
                        src="/icons/icon-whatsapp-orb.webp"
                        alt="Support"
                        className="w-full h-full object-cover block"
                    />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#131417]" />
                </button>
            </div>

            {/* Standalone Tutorial Video Modal (never nested inside popover) */}
            <AnimatedModal
                isOpen={showVideo}
                onClose={() => setShowVideo(false)}
                usePortal
                zIndex="z-[650]"
                backdropClassName="bg-black/85"
                className="relative w-full max-w-3xl bg-[#0e1015] border border-white/12 rounded-3xl overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.98)]"
            >
                <div className="px-5 py-3.5 border-b border-white/[0.07] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <Play size={15} className="text-orange-400 fill-orange-400" />
                        <h3 className="font-display text-sm font-bold text-white">How to Use Spynox</h3>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowVideo(false)}
                        className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-white/60 hover:text-white flex items-center justify-center cursor-pointer"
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
