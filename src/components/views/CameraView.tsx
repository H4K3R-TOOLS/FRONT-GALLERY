"use client";

import React, { useState, useEffect } from 'react';
import {
    Camera, Video, Square, RefreshCw, Maximize, Minimize,
    CheckSquare, Download, Trash2,
    Image as ImageIcon, Sliders, Radio, Clock, Play
} from 'lucide-react';
import { FastImage } from '@/components/FastThumbnail';
import { SpynoxSpinner } from '@/components/ui/MotionPrimitives';

interface CameraViewProps {
    cameraMode: 'front' | 'back';
    setCameraMode: (mode: 'front' | 'back') => void;
    cameraQuality: number;
    setCameraQuality: (q: number) => void;
    recordingDuration: number;
    setRecordingDuration: (d: number) => void;
    isLiveStreaming: boolean;
    isCapturingPhoto: boolean;
    isRecording: boolean;
    recordingProgress: { current: number; total: number };
    liveImageRef: React.RefObject<HTMLImageElement>;
    capturedMedia: any[];
    onToggleLiveStream: () => void;
    onCapturePhoto: () => void;
    onToggleRecording: () => void;
    setPreviewItem: (item: any) => void;
    setDeleteConfirmation: (data: { isOpen: boolean; ids: string[] }) => void;
    selectedDeviceId: string | null;
    cameraError?: string | null;
    onDismissCameraError?: () => void;
}

export default function CameraView({
    cameraMode,
    setCameraMode,
    cameraQuality,
    setCameraQuality,
    recordingDuration,
    setRecordingDuration,
    isLiveStreaming,
    isCapturingPhoto,
    isRecording,
    recordingProgress,
    liveImageRef,
    capturedMedia,
    onToggleLiveStream,
    onCapturePhoto,
    onToggleRecording,
    setPreviewItem,
    setDeleteConfirmation,
    selectedDeviceId,
    cameraError,
    onDismissCameraError
}: CameraViewProps) {
    const [isCameraFullscreen, setIsCameraFullscreen] = useState(false);
    const [isCameraSelectMode, setIsCameraSelectMode] = useState(false);
    const [cameraSelectedItems, setCameraSelectedItems] = useState<Set<string>>(new Set());
    const [isFrameReady, setIsFrameReady] = useState(false);

    useEffect(() => {
        if (!isLiveStreaming) {
            setIsFrameReady(false);
            return;
        }

        const img = liveImageRef.current;
        if (!img) return;

        const checkFrame = () => {
            if (img.src && !img.src.includes('R0lGODlhAQABAIAAAAAAAP') && img.src.startsWith('data:image')) {
                setIsFrameReady(true);
            }
        };

        img.addEventListener('load', checkFrame);
        checkFrame();

        return () => {
            img.removeEventListener('load', checkFrame);
        };
    }, [isLiveStreaming, liveImageRef]);

    const qualityOptions = [
        { val: 144, label: '144p' },
        { val: 240, label: '240p' },
        { val: 360, label: '360p' },
        { val: 480, label: '480p' },
        { val: 720, label: '720p' },
    ];

    const durationOptions = [
        { val: 30, label: '30s' },
        { val: 60, label: '1m' },
        { val: 120, label: '2m' },
        { val: 300, label: '5m' },
    ];

    const recPercent = recordingProgress.total > 0
        ? Math.min(100, (recordingProgress.current / recordingProgress.total) * 100)
        : 0;

    return (
        <div className={`space-y-3.5 sm:space-y-4 pb-20 sm:pb-12 ${
            isCameraFullscreen
                ? 'fixed inset-0 z-[9990] h-[100dvh] w-screen bg-[#050507] p-3 sm:p-5 flex flex-col justify-between overflow-hidden'
                : 'relative max-w-7xl mx-auto'
        }`}>
            {cameraError && (
                <div className="px-4 py-3 rounded-2xl flex items-center justify-between gap-3 border border-rose-500/30 bg-rose-500/10">
                    <p className="text-xs sm:text-sm font-medium text-rose-200 font-mono">{cameraError}</p>
                    {onDismissCameraError && (
                        <button
                            type="button"
                            onClick={onDismissCameraError}
                            className="text-xs font-semibold text-rose-300 hover:text-white px-2.5 py-1 rounded-lg bg-zinc-900/70 border border-rose-500/25 cursor-pointer shrink-0"
                        >
                            Dismiss
                        </button>
                    )}
                </div>
            )}

            {/* ── Top Lens Switcher & Status Bar ── */}
            {!isCameraFullscreen && (
                <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-2.5 sm:p-3 flex items-center justify-between gap-3">
                    <div className="grid grid-cols-2 bg-zinc-950 p-1 rounded-xl border border-zinc-800/80 w-full sm:w-auto sm:min-w-[260px]">
                        <button
                            type="button"
                            onClick={() => setCameraMode('back')}
                            className={`px-4 sm:px-5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
                                cameraMode === 'back'
                                    ? 'bg-orange-500 text-zinc-950 shadow-[0_0_16px_rgba(249,115,22,0.3)]'
                                    : 'text-zinc-400 hover:text-zinc-100'
                            }`}
                        >
                            Rear Lens
                        </button>
                        <button
                            type="button"
                            onClick={() => setCameraMode('front')}
                            className={`px-4 sm:px-5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
                                cameraMode === 'front'
                                    ? 'bg-orange-500 text-zinc-950 shadow-[0_0_16px_rgba(249,115,22,0.3)]'
                                    : 'text-zinc-400 hover:text-zinc-100'
                            }`}
                        >
                            Front Lens
                        </button>
                    </div>

                    {/* Status Pill */}
                    <div className="hidden sm:flex items-center gap-2 shrink-0">
                        {isLiveStreaming ? (
                            <div className="px-3 py-1.5 rounded-full bg-emerald-500/12 border border-emerald-500/30 text-emerald-300 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#10b981]" />
                                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider">Live · {cameraQuality}p</span>
                            </div>
                        ) : isRecording ? (
                            <div className="px-3 py-1.5 rounded-full bg-rose-500/12 border border-rose-500/30 text-rose-300 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider">
                                    REC {recordingProgress.current}s / {recordingProgress.total}s
                                </span>
                            </div>
                        ) : (
                            <div className="px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 flex items-center gap-2">
                                <Radio className="w-3.5 h-3.5 text-orange-400/80" />
                                <span className="text-[11px] font-mono font-medium uppercase tracking-wider">Ready</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ── Main Viewport + Captures Grid ── */}
            <div className={`grid grid-cols-1 ${isCameraFullscreen ? 'h-full flex-1 min-h-0' : 'lg:grid-cols-12'} gap-3.5 sm:gap-4`}>

                {/* Viewfinder Deck */}
                <div className={`flex flex-col gap-3.5 ${isCameraFullscreen ? 'h-full w-full min-h-0' : 'lg:col-span-8'}`}>

                    {/* Monitor Frame */}
                    <div className={`bg-[#111114] border border-zinc-800/80 rounded-2xl p-2 sm:p-2.5 relative overflow-hidden flex flex-col ${
                        isCameraFullscreen ? 'flex-1 min-h-0' : ''
                    }`}>
                        <div className={`w-full bg-[#060608] rounded-xl border border-zinc-800/70 overflow-hidden relative flex items-center justify-center ${
                            isCameraFullscreen ? 'flex-1 min-h-0' : 'aspect-video'
                        }`}>

                            {/* Subtle Viewfinder Grid */}
                            <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
                                backgroundImage: `
                                    linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px),
                                    linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)
                                `,
                                backgroundSize: '33.33% 33.33%'
                            }} />

                            {/* Corner Framing Brackets */}
                            <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-white/20 rounded-tl pointer-events-none z-10" />
                            <div className="absolute top-3 right-14 w-5 h-5 border-t-2 border-r-2 border-white/20 rounded-tr pointer-events-none z-10" />
                            <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-white/20 rounded-bl pointer-events-none z-10" />
                            <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-white/20 rounded-br pointer-events-none z-10" />

                            {/* Top Left Live Badge */}
                            <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5">
                                {isLiveStreaming ? (
                                    <span className="px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md border border-emerald-500/35 text-emerald-300 text-[10px] font-mono font-semibold uppercase tracking-wider flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                        LIVE · {cameraMode.toUpperCase()}
                                    </span>
                                ) : isRecording ? (
                                    <span className="px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md border border-rose-500/35 text-rose-300 text-[10px] font-mono font-semibold uppercase tracking-wider flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                                        REC {recordingProgress.current}s
                                    </span>
                                ) : (
                                    <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md border border-zinc-800/90 text-zinc-400 text-[10px] font-mono uppercase tracking-wider">
                                        {cameraMode === 'back' ? 'REAR' : 'FRONT'} · {cameraQuality}p
                                    </span>
                                )}
                            </div>

                            {/* Viewport Content */}
                            {isLiveStreaming ? (
                                <>
                                    {!isFrameReady && (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-[#060608]">
                                            <div className="relative flex items-center justify-center">
                                                <SpynoxSpinner size="xl" tone="orange" />
                                                <div className="absolute w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                                                    <Radio className="w-4 h-4 text-orange-400 animate-pulse" />
                                                </div>
                                            </div>
                                            <span className="text-[11px] font-mono font-semibold text-orange-400 mt-3 tracking-widest uppercase">
                                                Connecting Live Feed...
                                            </span>
                                            <span className="text-[10px] font-mono text-zinc-500 mt-0.5">
                                                Waiting for first sensor frame
                                            </span>
                                        </div>
                                    )}
                                    <img
                                        ref={liveImageRef}
                                        src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                                        className={`w-full h-full object-contain relative z-10 transition-opacity duration-200 ${
                                            isFrameReady ? 'opacity-100' : 'opacity-0'
                                        }`}
                                        alt=""
                                    />
                                </>
                            ) : isRecording ? (
                                <div className="absolute inset-0 flex items-center justify-center bg-rose-500/[0.04] z-10 px-4">
                                    <div className="flex flex-col items-center gap-4 w-full max-w-xs">
                                        <div className="w-16 h-16 rounded-2xl bg-rose-500/12 border border-rose-500/35 flex items-center justify-center shadow-[0_0_28px_rgba(244,63,94,0.25)]">
                                            <Square className="w-6 h-6 text-rose-400 fill-rose-400/20 animate-pulse" />
                                        </div>
                                        <div className="text-center space-y-1">
                                            <div className="text-xs font-mono font-semibold tracking-widest uppercase text-rose-400">
                                                Recording Video
                                            </div>
                                            <div className="text-2xl font-mono font-bold text-white tabular-nums">
                                                {recordingProgress.current}s <span className="text-sm text-zinc-500">/ {recordingProgress.total}s</span>
                                            </div>
                                        </div>
                                        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-rose-500 rounded-full transition-all duration-500"
                                                style={{ width: `${recPercent}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-3 relative z-10 px-4 text-center">
                                    <div className="w-16 h-16 rounded-2xl bg-zinc-900/90 border border-zinc-800 flex items-center justify-center">
                                        <Camera className="w-8 h-8 text-orange-400/70" strokeWidth={1.6} />
                                    </div>
                                    <div>
                                        <div className="text-xs font-mono font-semibold tracking-widest uppercase text-zinc-400">
                                            Camera Sensor Idle
                                        </div>
                                        <div className="text-[11px] text-zinc-600 mt-0.5">
                                            Tap Live, Shutter, or REC below
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Top Right Fullscreen Toggle */}
                            <button
                                type="button"
                                onClick={() => setIsCameraFullscreen(!isCameraFullscreen)}
                                className="absolute top-3 right-3 z-20 w-9 h-9 rounded-lg bg-black/70 hover:bg-zinc-800 backdrop-blur-md border border-zinc-700/70 flex items-center justify-center text-zinc-200 hover:text-white transition-all cursor-pointer"
                                title={isCameraFullscreen ? "Exit Fullscreen" : "Fullscreen Monitor"}
                            >
                                {isCameraFullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
                            </button>
                        </div>
                    </div>

                    {/* ── Shutter Action Deck ── */}
                    <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl px-4 py-3.5 sm:py-4 flex items-center justify-center gap-6 sm:gap-12">
                        {/* Live Stream */}
                        <button
                            type="button"
                            onClick={onToggleLiveStream}
                            className={`w-[68px] h-[68px] sm:w-[76px] sm:h-[76px] rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                                isLiveStreaming
                                    ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.22)]'
                                    : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white'
                            }`}
                            title="Live Video Stream"
                        >
                            <Video className={`w-5 h-5 ${isLiveStreaming ? 'text-emerald-400 animate-pulse' : 'text-orange-400'}`} />
                            <span className="text-[10px] font-semibold uppercase font-mono tracking-wider">
                                {isLiveStreaming ? 'Stop' : 'Live'}
                            </span>
                        </button>

                        {/* Master Shutter Button */}
                        <button
                            type="button"
                            onClick={onCapturePhoto}
                            disabled={isCapturingPhoto}
                            className={`w-[80px] h-[80px] sm:w-[92px] sm:h-[92px] rounded-full p-1.5 transition-all cursor-pointer border-2 ${
                                isCapturingPhoto
                                    ? 'border-orange-500/40 opacity-80 scale-95'
                                    : 'border-orange-400/50 hover:border-orange-400 hover:scale-[1.03] active:scale-95 shadow-[0_0_32px_rgba(249,115,22,0.3)]'
                            }`}
                            title="Capture Remote Photo"
                        >
                            <div className="w-full h-full rounded-full bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-inner">
                                {isCapturingPhoto ? (
                                    <RefreshCw className="animate-spin text-zinc-950 w-7 h-7" />
                                ) : (
                                    <Camera className="w-7 h-7 sm:w-8 sm:h-8 text-zinc-950" strokeWidth={2.2} />
                                )}
                            </div>
                        </button>

                        {/* Record Video */}
                        <button
                            type="button"
                            onClick={onToggleRecording}
                            className={`w-[68px] h-[68px] sm:w-[76px] sm:h-[76px] rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                                isRecording
                                    ? 'bg-rose-500/15 border-rose-500/45 text-rose-300 shadow-[0_0_24px_rgba(244,63,94,0.22)]'
                                    : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white'
                            }`}
                            title="Record Video Clip"
                        >
                            <span className={`w-4 h-4 rounded-full bg-rose-500 ${
                                isRecording ? 'animate-ping' : 'shadow-[0_0_10px_rgba(244,63,94,0.75)]'
                            }`} />
                            <span className="text-[10px] font-semibold uppercase font-mono tracking-wider">
                                {isRecording ? 'Stop' : 'REC'}
                            </span>
                        </button>
                    </div>

                    {/* ── Quality & Duration Controls ── */}
                    {!isCameraFullscreen && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-3 flex flex-col gap-2">
                                <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
                                    <Sliders className="w-3 h-3 text-orange-400" /> Stream Quality
                                </span>
                                <div className="grid grid-cols-5 gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800/80">
                                    {qualityOptions.map((opt) => (
                                        <button
                                            key={opt.val}
                                            type="button"
                                            onClick={() => setCameraQuality(opt.val)}
                                            className={`py-2 px-1 text-[11px] font-mono font-semibold rounded-lg transition-all text-center cursor-pointer ${
                                                cameraQuality === opt.val
                                                    ? 'bg-orange-500 text-zinc-950 shadow-sm'
                                                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-[#111114] border border-zinc-800/80 rounded-2xl p-3 flex flex-col gap-2">
                                <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
                                    <Clock className="w-3 h-3 text-rose-400" /> Clip Duration
                                </span>
                                <div className="grid grid-cols-4 gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800/80">
                                    {durationOptions.map((opt) => (
                                        <button
                                            key={opt.val}
                                            type="button"
                                            onClick={() => setRecordingDuration(opt.val)}
                                            className={`py-2 px-1 text-[11px] font-mono font-semibold rounded-lg transition-all text-center cursor-pointer ${
                                                recordingDuration === opt.val
                                                    ? 'bg-rose-500 text-white shadow-sm'
                                                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Right Panel: Recent Captures Tray ── */}
                {!isCameraFullscreen && (
                    <div className="lg:col-span-4 bg-[#111114] border border-zinc-800/80 rounded-2xl p-3.5 sm:p-4 flex flex-col h-[460px] lg:h-[620px]">
                        <div className="flex items-center justify-between mb-3 border-b border-zinc-800/80 pb-3">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-orange-500/12 border border-orange-500/25 flex items-center justify-center">
                                    <ImageIcon className="w-4 h-4 text-orange-400" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-xs sm:text-sm text-zinc-100">Recent Captures</h3>
                                    <p className="text-[10px] text-zinc-500 font-mono">{capturedMedia.length} saved</p>
                                </div>
                            </div>
                            {capturedMedia.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsCameraSelectMode(!isCameraSelectMode);
                                        setCameraSelectedItems(new Set());
                                    }}
                                    className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg border transition-all cursor-pointer ${
                                        isCameraSelectMode
                                            ? 'bg-orange-500/15 border-orange-500/40 text-orange-300'
                                            : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-100'
                                    }`}
                                >
                                    {isCameraSelectMode ? 'Cancel' : 'Select'}
                                </button>
                            )}
                        </div>

                        {/* Multi-Select Bar */}
                        {isCameraSelectMode && cameraSelectedItems.size > 0 && (
                            <div className="p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/30 mb-3 flex items-center justify-between">
                                <span className="text-xs font-semibold text-orange-300 font-mono">
                                    {cameraSelectedItems.size} selected
                                </span>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            Array.from(cameraSelectedItems).forEach(id => {
                                                const img = capturedMedia.find(i => i.id === id);
                                                if (img) window.open(img.url, '_blank');
                                            });
                                            setIsCameraSelectMode(false);
                                            setCameraSelectedItems(new Set());
                                        }}
                                        className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 hover:text-white cursor-pointer"
                                        title="Download Selected"
                                    >
                                        <Download size={13} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDeleteConfirmation({ isOpen: true, ids: Array.from(cameraSelectedItems) });
                                        }}
                                        className="p-1.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:text-rose-300 cursor-pointer"
                                        title="Delete Selected"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Grid */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar pr-0.5">
                            <div className="grid grid-cols-2 gap-2.5">
                                {capturedMedia.slice(0, 12).map((img: any, idx: number) => (
                                    <div
                                        key={img.id}
                                        className={`rounded-xl overflow-hidden flex flex-col bg-zinc-950 border transition-all ${
                                            isCameraSelectMode && cameraSelectedItems.has(img.id)
                                                ? 'border-orange-500 ring-1 ring-orange-500/40 scale-[0.98]'
                                                : 'border-zinc-800/80 hover:border-zinc-700'
                                        }`}
                                    >
                                        <div
                                            onClick={() => {
                                                if (isCameraSelectMode) {
                                                    const newSet = new Set(cameraSelectedItems);
                                                    if (newSet.has(img.id)) newSet.delete(img.id);
                                                    else newSet.add(img.id);
                                                    setCameraSelectedItems(newSet);
                                                } else {
                                                    setPreviewItem(img);
                                                }
                                            }}
                                            className="relative aspect-square cursor-pointer group overflow-hidden"
                                        >
                                            {img.isTemp ? (
                                                <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950">
                                                    <RefreshCw className="w-5 h-5 animate-spin text-orange-400 mb-1.5" />
                                                    <span className="text-[9px] text-orange-300 font-mono uppercase tracking-widest">
                                                        {img.resource_type === 'video' ? 'Uploading' : 'Saving'}
                                                    </span>
                                                </div>
                                            ) : img.resource_type === 'video' ? (
                                                <div className="w-full h-full bg-gradient-to-br from-zinc-900 via-[#111114] to-black flex flex-col items-center justify-center p-2 text-center">
                                                    <div className="w-10 h-10 rounded-full bg-orange-500/15 border border-orange-500/35 flex items-center justify-center text-orange-400 group-hover:scale-110 transition-transform mb-1.5">
                                                        <Play size={15} className="fill-orange-400 ml-0.5" />
                                                    </div>
                                                    <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest">Video Clip</span>
                                                </div>
                                            ) : (
                                                <FastImage
                                                    src={img.url}
                                                    alt="Captured"
                                                    className="w-full h-full object-cover pointer-events-none group-hover:scale-105 transition-transform duration-300"
                                                    priority={idx < 4}
                                                />
                                            )}

                                            {isCameraSelectMode && (
                                                <div className="absolute top-2 right-2">
                                                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                                                        cameraSelectedItems.has(img.id) ? 'bg-orange-500 border-orange-500' : 'bg-black/65 border-white/40'
                                                    }`}>
                                                        {cameraSelectedItems.has(img.id) && <CheckSquare size={11} className="text-zinc-950" />}
                                                    </div>
                                                </div>
                                            )}

                                            {img.resource_type === 'video' && (
                                                <div className="absolute top-1.5 left-1.5 bg-black/75 border border-zinc-800 rounded-md px-1.5 py-0.5 pointer-events-none flex items-center gap-1">
                                                    <Video size={9} className="text-orange-400" />
                                                    <span className="text-[8px] font-mono text-zinc-200 uppercase">MP4</span>
                                                </div>
                                            )}
                                        </div>

                                        {!isCameraSelectMode && (
                                            <div className="flex w-full p-1 gap-1 bg-[#111114] border-t border-zinc-800/80 mt-auto">
                                                <button
                                                    type="button"
                                                    onClick={async (e) => {
                                                        e.stopPropagation();
                                                        try {
                                                            const response = await fetch(img.url);
                                                            const blob = await response.blob();
                                                            const blobUrl = window.URL.createObjectURL(blob);
                                                            const link = document.createElement('a');
                                                            link.href = blobUrl;
                                                            link.download = img.name || (img.resource_type === 'video' ? 'video.mp4' : 'image.jpg');
                                                            document.body.appendChild(link);
                                                            link.click();
                                                            document.body.removeChild(link);
                                                            setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
                                                        } catch {
                                                            const link = document.createElement('a');
                                                            link.href = img.url;
                                                            link.download = img.name || 'download';
                                                            document.body.appendChild(link);
                                                            link.click();
                                                            document.body.removeChild(link);
                                                        }
                                                    }}
                                                    className="flex-1 py-1.5 flex justify-center items-center bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 rounded-lg transition-colors cursor-pointer"
                                                    title="Download"
                                                >
                                                    <Download size={12} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setDeleteConfirmation({ isOpen: true, ids: [img.id] });
                                                    }}
                                                    className="flex-1 py-1.5 flex justify-center items-center bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 rounded-lg transition-colors cursor-pointer"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {capturedMedia.length === 0 && (
                                <div className="w-full flex flex-col items-center justify-center text-center gap-2.5 p-6 min-h-[240px] rounded-xl border border-zinc-800/80 border-dashed bg-zinc-950/50">
                                    <Camera size={28} strokeWidth={1.5} className="text-zinc-600" />
                                    <p className="text-xs font-mono text-zinc-500">
                                        {!selectedDeviceId ? 'Select a device.' : 'No recent captures yet.'}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
