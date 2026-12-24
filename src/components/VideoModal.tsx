"use client";

import React, { useState } from 'react';
import { X, Play, Film, ArrowUpRight } from 'lucide-react';
import { AnimatedModal, ClayIconArt } from '@/components/ui/MotionPrimitives';

interface VideoModalProps {
    videoId: string;
    label?: string;
    variant?: 'thumbnail' | 'button' | 'card'; // thumbnail for login, button for menu, card for dashboard
}

const VideoModal = ({ videoId, label = "Watch Tutorial", variant = 'thumbnail' }: VideoModalProps) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            {variant === 'thumbnail' ? (
                <button
                    onClick={() => setIsOpen(true)}
                    className="w-full group relative aspect-video rounded-2xl overflow-hidden border border-white/10 hover:border-emerald-500/50 transition-all shadow-lg cursor-pointer"
                >
                    <img
                        src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                        alt="Video Thumbnail"
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="clay-cta-button w-12 h-12 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                            <Play className="w-5 h-5 text-white ml-0.5 fill-white" />
                        </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 to-transparent">
                        <p className="text-xs font-bold text-white/90">{label}</p>
                    </div>
                </button>
            ) : variant === 'card' ? (
                <div
                    onClick={() => setIsOpen(true)}
                    className="clay-card p-4 sm:p-5 lg:p-6 rounded-2xl lg:rounded-3xl relative overflow-hidden group cursor-pointer transition-all hover:border-orange-500/35 active:scale-[0.985] flex flex-col justify-between h-full min-h-[132px] lg:min-h-[188px]"
                >
                    <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 lg:space-y-2 min-w-0">
                            <div className="text-[10px] lg:text-[11px] font-mono font-bold text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                <span>Step-by-Step Guide</span>
                            </div>
                            <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                                <span className="font-display text-[15px] sm:text-[16px] lg:text-xl font-bold text-white tracking-tight">Watch Tutorial</span>
                                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/35 font-mono uppercase tracking-wider">3 MIN GUIDE</span>
                            </div>
                        </div>
                        <div className="clay-icon-pod w-12 h-12 lg:w-16 lg:h-16 rounded-2xl overflow-hidden border border-white/10 group-hover:border-orange-500/40 transition-colors shrink-0">
                            <ClayIconArt src="/icons/icon-tutorial.webp" alt="Watch Tutorial" />
                        </div>
                    </div>
                    <div className="pt-2.5 lg:pt-3 border-t border-white/5 flex items-center justify-between text-[10px] lg:text-[11px] font-mono text-white/45 group-hover:text-orange-300 transition-colors">
                        <span>Learn endpoint setup & control</span>
                        <ArrowUpRight size={13} className="shrink-0" />
                    </div>
                </div>
            ) : (
                <button
                    onClick={() => setIsOpen(true)}
                    className="clay-capsule w-full flex items-center gap-3.5 p-3.5 rounded-2xl hover:border-orange-500/40 transition-colors text-left cursor-pointer group"
                >
                    <div className="clay-icon-pod w-10 h-10 rounded-xl overflow-hidden border border-white/10 group-hover:border-orange-500/40 transition-colors shrink-0">
                        <ClayIconArt src="/icons/icon-tutorial.webp" alt="How to Use" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white group-hover:text-orange-300 transition-colors">How to Use</div>
                        <div className="text-[10px] text-white/45 font-mono">Watch video tutorial</div>
                    </div>
                </button>
            )}

            {/* ── Redesigned 3D Claymorphic Tutorial Modal ── */}
            <AnimatedModal
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                zIndex="z-[9999]"
                backdropClassName="bg-black/85 backdrop-blur-2xl"
                className="clay-card max-w-4xl w-full flex flex-col shadow-[0_25px_80px_rgba(0,0,0,0.95)] relative overflow-hidden border border-white/10 rounded-[2rem] sm:rounded-[2.5rem]"
                usePortal
            >
                {/* Top Bar with Title & Close Action */}
                <div className="px-5 sm:px-7 py-3.5 sm:py-4 border-b border-white/5 bg-black/40 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2.5">
                        <div className="clay-pill px-3 py-1 bg-rose-500/15 border border-rose-500/30 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-rose-500" />
                            <span className="text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-rose-200">
                                Step-by-Step Video Guide
                            </span>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsOpen(false)}
                        className="clay-button-sm w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-white/60 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Close Video"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Video Frame */}
                <div className="p-3 sm:p-5 bg-black/60">
                    <div className="w-full aspect-video rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/15 bg-black relative">
                        <iframe
                            width="100%"
                            height="100%"
                            src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
                            title="Tutorial Video"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            className="w-full h-full"
                        ></iframe>
                    </div>
                </div>

                {/* Footer Subtext */}
                <div className="px-5 sm:px-7 py-3 border-t border-white/5 bg-black/40 flex items-center justify-between text-[11px] font-mono text-white/45">
                    <span className="flex items-center gap-1.5 text-orange-300">
                        <Film size={13} />
                        <span>Spynox Setup Walkthrough</span>
                    </span>
                    <span>High-Definition • 1080p</span>
                </div>
            </AnimatedModal>
        </>
    );
};

export default VideoModal;
