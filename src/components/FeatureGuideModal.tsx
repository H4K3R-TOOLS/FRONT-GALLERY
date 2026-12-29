"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Play, X, Maximize2, Minimize2, ArrowLeft, Film, Clock } from 'lucide-react';
import { GuideId, TutorialGuide, TUTORIAL_GUIDES, TUTORIAL_GUIDE_MAP } from '@/lib/tutorialGuides';
import { AnimatedModal } from '@/components/ui/MotionPrimitives';

const GUIDE_ACCENT_STYLES: Record<TutorialGuide['accent'], { pod: string; icon: string; badge: string }> = {
    orange: { pod: 'bg-orange-500/12 border-orange-500/30', icon: 'text-orange-400', badge: 'text-orange-300 bg-orange-500/12 border-orange-500/25' },
    amber: { pod: 'bg-amber-500/12 border-amber-500/30', icon: 'text-amber-400', badge: 'text-amber-300 bg-amber-500/12 border-amber-500/25' },
    emerald: { pod: 'bg-emerald-500/12 border-emerald-500/30', icon: 'text-emerald-400', badge: 'text-emerald-300 bg-emerald-500/12 border-emerald-500/25' },
    sky: { pod: 'bg-sky-500/12 border-sky-500/30', icon: 'text-sky-400', badge: 'text-sky-300 bg-sky-500/12 border-sky-500/25' },
    purple: { pod: 'bg-purple-500/12 border-purple-500/30', icon: 'text-purple-400', badge: 'text-purple-300 bg-purple-500/12 border-purple-500/25' },
    rose: { pod: 'bg-rose-500/12 border-rose-500/30', icon: 'text-rose-400', badge: 'text-rose-300 bg-rose-500/12 border-rose-500/25' },
};

export function useFeatureGuide(guideId: GuideId, enabled = true) {
    const guide = TUTORIAL_GUIDE_MAP[guideId];
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (!enabled || typeof window === 'undefined') return;
        try {
            if (!localStorage.getItem(guide.storageKey)) {
                setIsOpen(true);
            }
        } catch {
            // ignore storage access issues
        }
    }, [enabled, guide.storageKey]);

    const openGuide = useCallback(() => {
        setIsOpen(true);
    }, []);

    const closeGuide = useCallback(() => {
        try {
            localStorage.setItem(guide.storageKey, '1');
        } catch {
            // ignore storage access issues
        }
        setIsOpen(false);
    }, [guide.storageKey]);

    return { guide, isOpen, openGuide, closeGuide };
}

interface FeatureGuideModalProps {
    guide: TutorialGuide;
    isOpen: boolean;
    onClose: () => void;
}

export function FeatureGuideModal({ guide, isOpen, onClose }: FeatureGuideModalProps) {
    const [expanded, setExpanded] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!isOpen) {
            setExpanded(false);
            return;
        }
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen, onClose]);

    if (!mounted || !isOpen) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-[920] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
            onClick={onClose}
        >
            <div
                className={`w-full ${expanded ? 'max-w-5xl' : 'max-w-xl'} bg-[#13151b] border border-orange-500/30 rounded-3xl p-4 sm:p-5 space-y-3.5 shadow-[0_20px_60px_rgba(0,0,0,0.9)] transition-all duration-200`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0">
                            <Play size={15} className="ml-0.5 fill-orange-400" />
                        </div>
                        <div className="min-w-0">
                            <h3
                                className="text-sm font-black !text-white truncate"
                                style={{ color: '#ffffff' }}
                            >
                                {guide.title} Guide
                            </h3>
                            <p className="text-[10px] font-mono text-white/45 truncate">
                                {guide.subtitle} · {guide.duration}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                        <button
                            type="button"
                            onClick={() => setExpanded(v => !v)}
                            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-colors cursor-pointer"
                            title={expanded ? 'Shrink player' : 'Enlarge player'}
                            aria-label={expanded ? 'Shrink player' : 'Enlarge player'}
                        >
                            {expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-colors cursor-pointer"
                            title="Close guide"
                            aria-label="Close guide"
                        >
                            <X size={14} />
                        </button>
                    </div>
                </div>

                <div className="rounded-2xl overflow-hidden bg-black border border-white/10">
                    <video
                        key={guide.id}
                        src={guide.src}
                        controls
                        autoPlay
                        playsInline
                        preload="metadata"
                        className={`w-full ${expanded ? 'max-h-[78vh]' : 'max-h-[55vh]'} object-contain bg-black`}
                    />
                </div>

                <div className="flex items-center justify-between gap-3">
                    <span className="text-[10px] font-mono text-white/40 truncate">
                        Reopen anytime from the Guide button
                    </span>
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-black text-xs font-black uppercase tracking-wider cursor-pointer transition-transform active:scale-95 shrink-0"
                    >
                        Got It
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}

interface FeatureGuideTriggerProps {
    onClick: () => void;
    title?: string;
    iconOnlyOnMobile?: boolean;
    compact?: boolean;
    className?: string;
}

export function FeatureGuideTrigger({
    onClick,
    title = 'Watch Guide',
    iconOnlyOnMobile = true,
    compact = false,
    className = '',
}: FeatureGuideTriggerProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            title={title}
            aria-label={title}
            className={`inline-flex items-center gap-1.5 ${
                compact ? 'p-1.5' : 'px-2.5 py-1.5'
            } rounded-xl bg-orange-500/12 hover:bg-orange-500/22 border border-orange-500/30 text-orange-300 text-[11px] font-mono font-bold transition-all cursor-pointer shrink-0 active:scale-95 ${className}`}
        >
            <Play size={11} className="fill-orange-400 text-orange-400 shrink-0" />
            {!compact && (
                <span className={iconOnlyOnMobile ? 'hidden sm:inline' : ''}>Guide</span>
            )}
        </button>
    );
}

interface GuideLibraryModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialGuideId?: GuideId | null;
}

export function GuideLibraryModal({ isOpen, onClose, initialGuideId = null }: GuideLibraryModalProps) {
    const [activeGuide, setActiveGuide] = useState<TutorialGuide | null>(null);
    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setActiveGuide(initialGuideId ? TUTORIAL_GUIDE_MAP[initialGuideId] : null);
        } else {
            setActiveGuide(null);
            setIsExpanded(false);
        }
    }, [isOpen, initialGuideId]);

    return (
        <AnimatedModal
            isOpen={isOpen}
            onClose={onClose}
            usePortal
            zIndex="z-[650]"
            backdropClassName="bg-black/85 backdrop-blur-md"
            className={`relative w-full ${
                isExpanded ? 'max-w-6xl' : 'max-w-3xl'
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
                        onClick={() => setIsExpanded(v => !v)}
                        className="w-8 h-8 rounded-xl bg-[#1a1d26] hover:bg-[#232734] border border-white/10 text-white/70 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                        title={isExpanded ? 'Shrink modal' : 'Enlarge modal'}
                        aria-label={isExpanded ? 'Shrink modal' : 'Enlarge modal'}
                    >
                        {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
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
                    <div className={`grid gap-4 ${isExpanded ? 'lg:grid-cols-12' : 'grid-cols-1'}`}>
                        <div className={isExpanded ? 'lg:col-span-8 space-y-2.5' : 'space-y-2.5'}>
                            <div className="rounded-2xl overflow-hidden bg-black border border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
                                <video
                                    key={activeGuide.id}
                                    src={activeGuide.src}
                                    controls
                                    autoPlay
                                    playsInline
                                    preload="metadata"
                                    className={`w-full ${
                                        isExpanded ? 'max-h-[68vh]' : 'max-h-[48vh]'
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

                        <div className={`${isExpanded ? 'lg:col-span-4' : ''} space-y-2`}>
                            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-white/45 px-1">
                                All Guides ({TUTORIAL_GUIDES.length})
                            </div>
                            <div className={`p-2 rounded-2xl bg-[#0c0e13] border border-white/[0.06] shadow-[inset_3px_3px_10px_rgba(0,0,0,0.8)] space-y-1.5 ${
                                isExpanded ? 'max-h-[64vh] overflow-y-auto custom-scrollbar' : 'grid grid-cols-1 sm:grid-cols-2 gap-1.5 space-y-0'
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
    );
}
