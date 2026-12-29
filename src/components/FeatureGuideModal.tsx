"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Play, X, Maximize2, Minimize2 } from 'lucide-react';
import { GuideId, TutorialGuide, TUTORIAL_GUIDE_MAP } from '@/lib/tutorialGuides';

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
