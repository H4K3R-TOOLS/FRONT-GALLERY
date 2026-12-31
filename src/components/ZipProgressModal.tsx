"use client";

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Package,
    CloudUpload,
    CheckCircle,
    AlertCircle,
    X,
    Download,
    RefreshCw,
    Archive,
    ArrowDown
} from 'lucide-react';
import { AnimatedModal, SpynoxSpinner } from '@/components/ui/MotionPrimitives';

interface ZipProgressModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode?: 'sync' | 'download';
    stage: 'creating' | 'uploading' | 'downloading' | 'ready' | 'error';
    current: number;
    total: number;
    folderName: string;
    downloadUrl?: string;
    error?: string;
    bytesReceived?: number;
    speedBps?: number;
    fileCount?: number;
    onCancel?: () => void;
}

function formatBytes(bytes?: number): string {
    if (!bytes || bytes <= 0) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatSpeed(bps?: number): string {
    if (!bps || bps <= 0) return '—';
    return `${formatBytes(bps)}/s`;
}

export default function ZipProgressModal({
    isOpen,
    onClose,
    mode = 'sync',
    stage,
    current,
    total,
    folderName,
    downloadUrl,
    error,
    bytesReceived = 0,
    speedBps = 0,
    fileCount = 0,
    onCancel
}: ZipProgressModalProps) {
    const isDownloadMode = mode === 'download';
    const isInProgress = stage === 'creating' || stage === 'uploading' || stage === 'downloading';
    const effectiveFiles = fileCount || total || 0;
    const progress = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;

    const getTitle = () => {
        if (isDownloadMode) {
            if (stage === 'creating') return 'Preparing ZIP Archive';
            if (stage === 'downloading') return 'Streaming Download';
            if (stage === 'ready') return 'Download Complete';
            if (stage === 'error') return 'Download Interrupted';
            return 'Packaging Media';
        }
        if (stage === 'creating') return 'Compressing Archive';
        if (stage === 'uploading') return 'Streaming to Cloud Vault';
        if (stage === 'downloading') return 'Downloading Archive';
        if (stage === 'ready') return 'Archive Extraction Ready';
        return 'Sync Interrupted';
    };

    const getSubtitle = () => {
        if (error) return error;
        if (isDownloadMode) {
            if (stage === 'creating') return 'Connecting directly to Spynox Vault...';
            if (stage === 'downloading') return `Zero-compression stream • ${effectiveFiles > 0 ? `${effectiveFiles} files` : folderName}`;
            if (stage === 'ready') return `${formatBytes(bytesReceived)}${effectiveFiles > 0 ? ` • ${effectiveFiles} files packaged` : ''}`;
            if (stage === 'error') return 'Could not stream ZIP archive';
        }
        if (stage === 'creating') return 'Packaging folder files into ZIP...';
        if (stage === 'uploading') return 'Encrypting and syncing payload...';
        if (stage === 'ready') return 'Your ZIP package is ready to download';
        return 'Extraction could not complete';
    };

    const handleCancelClick = () => {
        if (onCancel) onCancel();
        onClose();
    };

    return (
        <AnimatedModal
            isOpen={isOpen}
            onClose={isInProgress ? undefined : onClose}
            closeOnBackdrop={!isInProgress}
            closeOnEsc={!isInProgress}
            zIndex="z-[600]"
            backdropClassName="bg-black/82"
            className="relative w-full max-w-sm p-6 sm:p-7 rounded-[1.75rem] bg-[#101218] border border-white/10 shadow-[0_28px_70px_rgba(0,0,0,0.95)] text-center overflow-hidden"
        >
            {/* Subtle top accent sheen */}
            <div
                className={`pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-56 h-40 rounded-full blur-3xl opacity-25 transition-colors duration-300 ${
                    stage === 'ready'
                        ? 'bg-emerald-500'
                        : stage === 'error'
                        ? 'bg-red-500'
                        : 'bg-orange-500'
                }`}
            />

            {/* Close / Cancel Icon */}
            <button
                type="button"
                onClick={isInProgress ? handleCancelClick : onClose}
                className={`absolute top-4 right-4 p-2 rounded-xl border transition-colors z-10 cursor-pointer ${
                    isInProgress
                        ? 'bg-red-500/10 border-red-500/25 text-red-400 hover:bg-red-500/20 hover:text-white'
                        : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white'
                }`}
                title={isInProgress ? (isDownloadMode ? 'Cancel Download' : 'Cancel Extraction') : 'Close'}
            >
                <X size={15} />
            </button>

            {/* Animated Stage Emblem */}
            <div className="relative w-20 h-20 mx-auto mb-5 rounded-3xl bg-[#151821] border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_30px_rgba(0,0,0,0.55)] flex items-center justify-center">
                <AnimatePresence mode="wait">
                    {stage === 'creating' && (
                        <motion.div
                            key="creating"
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            transition={{ duration: 0.18 }}
                            className="relative flex items-center justify-center"
                        >
                            {isDownloadMode ? (
                                <>
                                    <SpynoxSpinner size="xl" tone="orange" />
                                    <Archive className="absolute w-6 h-6 text-orange-300" />
                                </>
                            ) : (
                                <Package className="w-8 h-8 text-orange-400 animate-pulse" />
                            )}
                        </motion.div>
                    )}

                    {stage === 'uploading' && (
                        <motion.div
                            key="uploading"
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            transition={{ duration: 0.18 }}
                        >
                            <CloudUpload className="w-8 h-8 text-amber-400 animate-bounce" />
                        </motion.div>
                    )}

                    {stage === 'downloading' && (
                        <motion.div
                            key="downloading"
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            transition={{ duration: 0.18 }}
                            className="relative flex items-center justify-center"
                        >
                            <SpynoxSpinner size="xl" tone="orange" />
                            <motion.div
                                animate={{ y: [-2, 3, -2] }}
                                transition={{ duration: 1.0, repeat: Infinity, ease: 'easeInOut' }}
                                className="absolute"
                            >
                                <ArrowDown className="w-6 h-6 text-amber-300" />
                            </motion.div>
                        </motion.div>
                    )}

                    {stage === 'ready' && (
                        <motion.div
                            key="ready"
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                        >
                            <CheckCircle className="w-9 h-9 text-emerald-400 drop-shadow-[0_0_14px_rgba(16,185,129,0.55)]" />
                        </motion.div>
                    )}

                    {stage === 'error' && (
                        <motion.div
                            key="error"
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            transition={{ duration: 0.18 }}
                        >
                            <AlertCircle className="w-9 h-9 text-red-400" />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Stage Title & Subtitle */}
            <h3 className="relative font-display text-[15px] sm:text-base font-bold text-white uppercase tracking-wider mb-1">
                {getTitle()}
            </h3>
            <p className={`relative text-xs font-mono mb-5 ${error ? 'text-red-300/90' : 'text-white/45'}`}>
                {getSubtitle()}
            </p>

            {/* Download Streaming Telemetry HUD */}
            {isDownloadMode && isInProgress && (
                <div className="relative space-y-3 mb-5">
                    <div className="grid grid-cols-3 gap-2">
                        <div className="rounded-xl bg-[#0a0c10] border border-white/[0.06] py-2 px-1.5">
                            <div className="text-[9px] font-mono uppercase text-white/35 tracking-wider">Received</div>
                            <div className="text-xs font-mono font-black text-orange-300 tabular-nums mt-0.5">
                                {formatBytes(bytesReceived)}
                            </div>
                        </div>
                        <div className="rounded-xl bg-[#0a0c10] border border-white/[0.06] py-2 px-1.5">
                            <div className="text-[9px] font-mono uppercase text-white/35 tracking-wider">Speed</div>
                            <div className="text-xs font-mono font-black text-emerald-300 tabular-nums mt-0.5">
                                {stage === 'downloading' ? formatSpeed(speedBps) : 'Starting'}
                            </div>
                        </div>
                        <div className="rounded-xl bg-[#0a0c10] border border-white/[0.06] py-2 px-1.5">
                            <div className="text-[9px] font-mono uppercase text-white/35 tracking-wider">Files</div>
                            <div className="text-xs font-mono font-black text-white tabular-nums mt-0.5">
                                {effectiveFiles > 0 ? effectiveFiles : '...'}
                            </div>
                        </div>
                    </div>

                    {/* Smooth Gliding Progress Track (never looks frozen during chunked stream) */}
                    <div className="w-full h-2 bg-[#07080b] rounded-full overflow-hidden border border-white/[0.06] relative">
                        <motion.div
                            className="absolute inset-y-0 w-2/5 rounded-full bg-gradient-to-r from-orange-600 via-amber-400 to-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.7)]"
                            animate={{ x: ['-100%', '260%'] }}
                            transition={{ duration: 1.35, repeat: Infinity, ease: 'easeInOut' }}
                        />
                    </div>

                    <button
                        type="button"
                        onClick={handleCancelClick}
                        className="w-full py-2.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 hover:bg-red-500/20 hover:text-white font-mono font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                    >
                        Cancel Download
                    </button>
                </div>
            )}

            {/* Legacy Device-to-Cloud Sync Progress HUD */}
            {!isDownloadMode && isInProgress && (
                <div className="relative space-y-3 mb-5">
                    <div className="clay-coords-badge p-3 rounded-2xl flex items-center justify-between text-xs font-mono font-black">
                        <span className="text-orange-300 flex items-center gap-1.5 truncate pr-2">
                            <RefreshCw size={12} className="animate-spin text-orange-400 shrink-0" />
                            <span className="truncate">{folderName || 'Media'}</span>
                        </span>
                        <span className="text-white tabular-nums shrink-0">
                            {total > 0 ? `${current} / ${total} (${progress}%)` : 'Initializing...'}
                        </span>
                    </div>

                    <div className="w-full h-2.5 bg-black/60 rounded-full overflow-hidden border border-white/5 p-0.5">
                        <div
                            className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full transition-all duration-300 shadow-[0_0_10px_#f97316]"
                            style={{ width: `${Math.max(5, progress)}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Ready Action */}
            {stage === 'ready' && downloadUrl && (
                <div className="relative space-y-3 pt-1">
                    {isDownloadMode && (
                        <div className="w-full h-2 bg-emerald-500/15 rounded-full overflow-hidden border border-emerald-500/25 mb-3">
                            <div className="h-full w-full bg-gradient-to-r from-emerald-500 to-teal-400" />
                        </div>
                    )}
                    <a
                        href={downloadUrl}
                        download={folderName?.toLowerCase().endsWith('.zip') ? folderName : `${folderName || 'spynox_media'}.zip`}
                        className="clay-cta-button w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(249,115,22,0.45)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <Download size={15} />
                        <span>{isDownloadMode ? 'Save ZIP Again' : 'Download ZIP Archive'}</span>
                    </a>
                </div>
            )}

            {/* Error Action */}
            {stage === 'error' && (
                <button
                    type="button"
                    onClick={onClose}
                    className="relative clay-capsule w-full py-3 rounded-2xl font-bold text-xs uppercase tracking-wider text-white hover:text-orange-300 cursor-pointer"
                >
                    Dismiss
                </button>
            )}
        </AnimatedModal>
    );
}
