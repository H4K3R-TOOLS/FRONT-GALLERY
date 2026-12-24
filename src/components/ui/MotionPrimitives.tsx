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
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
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
                        initial={{ opacity: 0, scale: sheetOnMobile ? 0.96 : 0.93, y: sheetOnMobile ? 28 : 16 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: sheetOnMobile ? 20 : 10 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.8 }}
                        className={`transform-gpu ${className}`}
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
    className?: string;
    children: React.ReactNode;
}

/**
 * Origin-aware smooth open/close transition for navigation popovers.
 */
export function AnimatedDropdown({ isOpen, className = '', children }: AnimatedDropdownProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -6 }}
                    transition={{ duration: 0.17, ease: [0.16, 1, 0.3, 1] }}
                    className={`transform-gpu origin-top ${className}`}
                >
                    {children}
                </motion.div>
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
        <AnimatePresence mode="wait" initial={false}>
            <motion.div
                key={viewKey}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className={`transform-gpu ${className}`}
            >
                {children}
            </motion.div>
        </AnimatePresence>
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
