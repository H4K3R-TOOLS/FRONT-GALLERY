"use client";

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface AnimatedModalProps {
    isOpen: boolean;
    onClose?: () => void;
    zIndex?: string;
    className?: string;
    backdropClassName?: string;
    children: React.ReactNode;
    usePortal?: boolean;
    closeOnBackdrop?: boolean;
    closeOnEsc?: boolean;
    sheetOnMobile?: boolean;
}

/**
 * GPU-composited Framer Motion modal wrapper providing silky spring enter/exit
 * transitions, Escape-to-close, and optional mobile bottom-sheet motion.
 */
export function AnimatedModal({
    isOpen,
    onClose,
    zIndex = 'z-[9999]',
    className = '',
    backdropClassName = 'bg-black/80 backdrop-blur-md',
    children,
    usePortal = false,
    closeOnBackdrop = true,
    closeOnEsc = true,
    sheetOnMobile = false,
}: AnimatedModalProps) {
    useEffect(() => {
        if (!isOpen || !closeOnEsc || !onClose) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, closeOnEsc, onClose]);

    const content = (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                    className={`fixed inset-0 ${zIndex} flex ${
                        sheetOnMobile ? 'items-end sm:items-center' : 'items-center'
                    } justify-center p-3 sm:p-4 ${backdropClassName}`}
                    onClick={(e) => {
                        if (closeOnBackdrop && onClose && e.target === e.currentTarget) {
                            onClose();
                        }
                    }}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: sheetOnMobile ? 0.97 : 0.96, y: sheetOnMobile ? 20 : 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.97, y: sheetOnMobile ? 14 : 6 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className={className}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {children}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );

    if (usePortal && typeof document !== 'undefined') {
        return createPortal(content, document.body);
    }
    return content;
}

interface AnimatedDropdownProps {
    isOpen: boolean;
    /** Outer wrapper handles fixed/absolute positioning & CSS transforms (e.g. -translate-x-1/2) so Framer Motion never overrides centering. */
    wrapperClassName?: string;
    /** Inner panel handles surface styling, padding, border, shadow. */
    className?: string;
    children: React.ReactNode;
}

/**
 * Origin-aware silky open/close popover transition.
 * Separating wrapper positioning from inner motion transform prevents
 * Framer Motion from clobbering Tailwind's `-translate-x-1/2` centering.
 */
export function AnimatedDropdown({
    isOpen,
    wrapperClassName = '',
    className = '',
    children,
}: AnimatedDropdownProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className={wrapperClassName}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.94, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -8 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        style={{ transformOrigin: 'top center' }}
                        className={`transform-gpu will-change-[transform,opacity] ${className}`}
                    >
                        {children}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

interface ViewTransitionProps {
    viewKey: string;
    className?: string;
    children: React.ReactNode;
}

/**
 * Smooth cross-fade & micro-lift transition when switching between Dashboard and Tool Views.
 */
export function ViewTransition({ viewKey, className = '', children }: ViewTransitionProps) {
    return (
        <div className={`relative ${className}`}>
            {/* Subtle branded top sweep indicator when switching tools */}
            <motion.div
                key={`bar-${viewKey}`}
                initial={{ scaleX: 0, opacity: 1 }}
                animate={{ scaleX: 1, opacity: 0 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left center' }}
                className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-orange-500 via-amber-400 to-orange-500 z-[9999] pointer-events-none shadow-[0_0_12px_rgba(249,115,22,0.7)]"
            />
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={viewKey}
                    initial={{ opacity: 0, y: 10, scale: 0.992 }}
                    animate={{ opacity: 1, y: 0, scale: 1, transitionEnd: { transform: 'none' } }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full"
                >
                    {children}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

interface ClayIconArtProps {
    src: string;
    alt: string;
    size?: number;
    className?: string;
}

/**
 * Seamless frame for bespoke 3D Obsidian Claymorphic icons rendered on #131417 background.
 */
export function ClayIconArt({ src, alt, className = 'w-full h-full' }: ClayIconArtProps) {
    return (
        <img
            src={src}
            alt={alt}
            loading="eager"
            decoding="async"
            className={`${className} object-cover rounded-[inherit] select-none pointer-events-none transition-transform duration-300 group-hover:scale-110`}
        />
    );
}

/* ══════════════════════════════════════════════════════════════════════════════
   UNIFIED SPYNOX SPINNERS, PROGRESS BARS & SKELETON LOADERS
   ══════════════════════════════════════════════════════════════════════════════ */

interface SpynoxSpinnerProps {
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    tone?: 'orange' | 'emerald' | 'amber' | 'rose' | 'white';
    className?: string;
}

const SPINNER_SIZES = {
    xs: 'w-3.5 h-3.5 border-[1.5px]',
    sm: 'w-4 h-4 border-2',
    md: 'w-7 h-7 border-2',
    lg: 'w-11 h-11 border-[3px]',
    xl: 'w-16 h-16 border-[3px]',
};

const SPINNER_TONES = {
    orange: { outer: 'border-orange-500/20 border-t-orange-500', inner: 'border-amber-400/15 border-b-amber-400' },
    emerald: { outer: 'border-emerald-500/20 border-t-emerald-400', inner: 'border-teal-400/15 border-b-teal-400' },
    amber: { outer: 'border-amber-500/20 border-t-amber-400', inner: 'border-orange-400/15 border-b-orange-400' },
    rose: { outer: 'border-rose-500/20 border-t-rose-400', inner: 'border-orange-400/15 border-b-orange-400' },
    white: { outer: 'border-white/20 border-t-white', inner: 'border-white/10 border-b-white/70' },
};

/**
 * Dual-ring GPU-accelerated obsidian spinner matching Spynox design language.
 */
export function SpynoxSpinner({ size = 'md', tone = 'orange', className = '' }: SpynoxSpinnerProps) {
    const t = SPINNER_TONES[tone];
    const hasInner = size === 'lg' || size === 'xl';
    const hasPosition = /\b(absolute|fixed|sticky|static)\b/.test(className);

    return (
        <span
            role="status"
            aria-label="Loading"
            className={`${hasPosition ? '' : 'relative '}inline-flex items-center justify-center shrink-0 ${className}`}
        >
            <span className={`${SPINNER_SIZES[size]} rounded-full ${t.outer} animate-spin`} />
            {hasInner && (
                <span
                    className={`absolute ${size === 'xl' ? 'w-10 h-10 border-2' : 'w-6 h-6 border-2'} rounded-full ${t.inner} animate-spin-reverse`}
                />
            )}
        </span>
    );
}

/**
 * Slim indeterminate shimmer progress strip shown while refreshing existing data.
 */
export function SpynoxSyncBar({ className = '' }: { className?: string }) {
    return (
        <div className={`w-full h-1 rounded-full bg-white/[0.04] overflow-hidden relative ${className}`}>
            <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-orange-500 to-amber-400 animate-spynox-progress" />
        </div>
    );
}

export function SkeletonBlock({ className = '' }: { className?: string }) {
    return <div className={`rounded-xl spynox-shimmer bg-white/[0.03] border border-white/[0.04] ${className}`} />;
}

export function FolderGridSkeleton({ count = 4 }: { count?: number }) {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4" aria-busy="true">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="clay-capsule p-3.5 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                        <SkeletonBlock className="w-10 h-10 rounded-xl" />
                        <SkeletonBlock className="w-14 h-5 rounded-lg" />
                    </div>
                    <div className="space-y-1.5">
                        <SkeletonBlock className="h-3.5 w-3/4 rounded-md" />
                        <SkeletonBlock className="h-2.5 w-1/2 rounded-md" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function MediaGridSkeleton({ count = 10 }: { count?: number }) {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4" aria-busy="true">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="clay-capsule aspect-square rounded-2xl p-1">
                    <SkeletonBlock className="w-full h-full rounded-[0.85rem]" />
                </div>
            ))}
        </div>
    );
}

export function ListCardsSkeleton({ count = 5 }: { count?: number }) {
    return (
        <div className="space-y-3" aria-busy="true">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="clay-capsule p-4 rounded-2xl space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 flex-1">
                            <SkeletonBlock className="w-8 h-8 rounded-lg shrink-0" />
                            <SkeletonBlock className="h-3.5 w-32 rounded-md" />
                        </div>
                        <SkeletonBlock className="h-3 w-16 rounded-md" />
                    </div>
                    <SkeletonBlock className="h-12 w-full rounded-xl" />
                </div>
            ))}
        </div>
    );
}

export function ContactGridSkeleton({ count = 8 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-3.5" aria-busy="true">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="clay-capsule p-3.5 rounded-2xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <SkeletonBlock className="w-10 h-10 rounded-xl shrink-0" />
                        <div className="space-y-1.5 flex-1">
                            <SkeletonBlock className="h-3.5 w-3/4 rounded-md" />
                            <SkeletonBlock className="h-2.5 w-1/2 rounded-md" />
                        </div>
                    </div>
                    <SkeletonBlock className="w-8 h-8 rounded-xl shrink-0" />
                </div>
            ))}
        </div>
    );
}

export function DeviceSpecsSkeleton({ count = 8 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3" aria-busy="true">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="clay-capsule p-3.5 rounded-2xl flex items-center gap-3">
                    <SkeletonBlock className="w-10 h-10 rounded-xl shrink-0" />
                    <div className="space-y-1.5 flex-1">
                        <SkeletonBlock className="h-2.5 w-16 rounded-md" />
                        <SkeletonBlock className="h-3.5 w-28 rounded-md" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function FileRowSkeleton({ viewMode = 'list', count = 8 }: { viewMode?: 'grid' | 'list'; count?: number }) {
    if (viewMode === 'grid') {
        return (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3" aria-busy="true">
                {Array.from({ length: count }).map((_, i) => (
                    <div key={i} className="bg-[#111318]/60 border border-white/[0.06] rounded-2xl p-3 flex flex-col items-center gap-2.5">
                        <SkeletonBlock className="w-12 h-12 rounded-xl" />
                        <SkeletonBlock className="h-3 w-4/5 rounded-md" />
                        <SkeletonBlock className="h-2.5 w-1/2 rounded-md" />
                    </div>
                ))}
            </div>
        );
    }
    return (
        <div className="divide-y divide-white/[0.04] bg-[#111318]/60 border border-white/[0.06] rounded-2xl overflow-hidden" aria-busy="true">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-3.5 py-3">
                    <SkeletonBlock className="w-9 h-9 rounded-xl shrink-0" />
                    <div className="space-y-1.5 flex-1">
                        <SkeletonBlock className="h-3.5 w-2/5 rounded-md" />
                        <SkeletonBlock className="h-2.5 w-1/4 rounded-md" />
                    </div>
                    <SkeletonBlock className="w-7 h-7 rounded-lg shrink-0" />
                </div>
            ))}
        </div>
    );
}
