"use client";

import React, { useState, useEffect } from 'react';
import {
    Camera, Video, Square, RefreshCw, Maximize, Minimize,
    CheckSquare, Download, Trash2, Play,
    Image as ImageIcon, Sliders, Radio, Clock, Aperture
} from 'lucide-react';
import { FastImage } from '@/components/FastThumbnail';
import { SpynoxSpinner } from '@/components/ui/MotionPrimitives';
import { FeatureGuideModal, FeatureGuideTrigger, useFeatureGuide } from '@/components/FeatureGuideModal';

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

    const recPct = recordingProgress.total > 0
        ? Math.min(100, (recordingProgress.current / recordingProgress.total) * 100)
        : 0;
    const cameraGuide = useFeatureGuide('camera');

    return (
        <div className={`max-w-6xl mx-auto space-y-3 sm:space-y-4 pb-20 sm:pb-14 ${
            isCameraFullscreen
                ? 'fixed inset-0 z-[9990] h-[100dvh] w-screen max-w-none bg-[#07090e] p-2.5 sm:p-5 flex flex-col justify-between overflow-hidden'
                : 'relative'
        }`}>
            {/* Error Banner */}
            {cameraError && (
                <div className="clay-card-error px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-3 border border-rose-500/35 bg-rose-500/10">
                    <p className="text-xs font-semibold text-rose-200 font-mono truncate">{cameraError}</p>
                    {onDismissCameraError && (
                        <button
                            type="button"
                            onClick={onDismissCameraError}
                            className="clay-button-sm text-[11px] font-bold text-rose-300 hover:text-white px-2.5 py-1 rounded-lg cursor-pointer shrink-0"
                        >
                            Dismiss
                        </button>
                    )}
                </div>
            )}

            {/* ── Compact Top Clay Segment Switcher ── */}
            {!isCameraFullscreen && (
                <div className="clay-card px-2.5 py-2 sm:px-3.5 sm:py-2.5 flex items-center justify-between gap-2.5">
                    {/* Lens Switcher */}
                    <div className="flex items-center bg-[#0b0d12] p-1 rounded-xl border border-white/[0.06] shadow-inner flex-1 sm:flex-none sm:min-w-[250px]">
                        <button
                            type="button"
                            onClick={() => setCameraMode('back')}
                            className={`flex-1 px-3 sm:px-5 py-2 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 ${
                                cameraMode === 'back'
                                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-[0_4px_14px_rgba(249,115,22,0.45)]'
                                    : 'text-white/40 hover:text-white/80'
                            }`}
                        >
                            <Camera className="w-3.5 h-3.5 hidden sm:inline" />
                            <span>Rear Lens</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setCameraMode('front')}
                            className={`flex-1 px-3 sm:px-5 py-2 rounded-lg text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 ${
                                cameraMode === 'front'
                                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-[0_4px_14px_rgba(249,115,22,0.45)]'
                                    : 'text-white/40 hover:text-white/80'
                            }`}
                        >
                            <Aperture className="w-3.5 h-3.5 hidden sm:inline" />
                            <span>Front Lens</span>
                        </button>
                    </div>

                    {/* Desktop Quick Telemetry + Status Pill */}
                    <div className="flex items-center gap-2 shrink-0">
                        <FeatureGuideTrigger
                            onClick={cameraGuide.openGuide}
                            title="Watch Camera Guide"
                            iconOnlyOnMobile
                        />
                        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-black/30 border border-white/[0.05] text-[10px] font-mono text-white/50">
                            <span>{cameraQuality}p</span>
                            <span className="text-white/20">•</span>
                            <span>{recordingDuration >= 60 ? `${recordingDuration / 60}m` : `${recordingDuration}s`}</span>
                        </div>

                        {isLiveStreaming ? (
                            <div className="clay-pill px-2.5 sm:px-3 py-1.5 clay-pill-emerald text-emerald-300 flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#10b981]" />
                                <span className="text-[10px] font-mono font-black uppercase tracking-wider">Live</span>
                            </div>
                        ) : isRecording ? (
                            <div className="clay-pill px-2.5 sm:px-3 py-1.5 bg-red-500/15 border border-red-500/40 text-red-300 flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                                <span className="text-[10px] font-mono font-black uppercase tracking-wider tabular-nums">
                                    {recordingProgress.current}s
                                </span>
                            </div>
                        ) : (
                            <div className="clay-pill px-2.5 sm:px-3 py-1.5 bg-white/[0.04] border border-white/[0.06] text-white/50 flex items-center gap-1.5">
                                <Radio className="w-3 h-3 text-orange-400/80" />
                                <span className="text-[10px] font-mono font-bold uppercase tracking-wider hidden sm:inline">Ready</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ── Main Grid (Mobile Stacked / Laptop Asymmetric 12-col) ── */}
            <div className={`grid grid-cols-1 ${isCameraFullscreen ? 'h-full flex-1 min-h-0' : 'lg:grid-cols-12'} gap-3 sm:gap-4`}>

                {/* Left: Viewfinder + Shutter Deck + Controls */}
                <div className={`flex flex-col gap-3 sm:gap-3.5 ${isCameraFullscreen ? 'h-full w-full min-h-0' : 'lg:col-span-8'}`}>

                    {/* Clay Viewfinder Monitor */}
                    <div className={`clay-card p-1.5 sm:p-2.5 relative overflow-hidden flex flex-col ${
                        isCameraFullscreen ? 'flex-1 min-h-0' : ''
                    }`}>
                        <div className={`w-full bg-[#06080d] rounded-[1.25rem] sm:rounded-[1.6rem] border border-white/[0.08] overflow-hidden relative flex items-center justify-center shadow-[inset_0_4px_24px_rgba(0,0,0,0.9)] ${
                            isCameraFullscreen ? 'flex-1 min-h-0' : 'aspect-[16/10] sm:aspect-video'
                        }`}>
                            {/* Subtle Optical Rule-of-Thirds Grid */}
                            <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
                                backgroundImage: `
                                    linear-gradient(rgba(249,115,22,0.08) 1px, transparent 1px),
                                    linear-gradient(90deg, rgba(249,115,22,0.08) 1px, transparent 1px)
                                `,
                                backgroundSize: '33.33% 33.33%'
                            }} />

                            {/* Subtle Top Lens Glow */}
                            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-40 bg-orange-500/[0.07] blur-[60px] rounded-full pointer-events-none" />

                            {/* Top-Left Live HUD Badge */}
                            <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 z-20 flex items-center gap-1.5">
                                {isLiveStreaming ? (
                                    <div className="clay-coords-badge px-2.5 py-1 rounded-lg flex items-center gap-1.5 text-[9px] sm:text-[10px] font-mono font-black uppercase tracking-wider text-emerald-300">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_#10b981]" />
                                        <span>LIVE • {cameraMode.toUpperCase()}</span>
                                    </div>
                                ) : isRecording ? (
                                    <div className="clay-coords-badge px-2.5 py-1 rounded-lg border-red-500/40 flex items-center gap-1.5 text-[9px] sm:text-[10px] font-mono font-black uppercase tracking-wider text-red-300">
                                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                                        <span className="tabular-nums">REC {recordingProgress.current}s</span>
                                    </div>
                                ) : (
                                    <div className="px-2 py-0.5 rounded-md bg-black/55 backdrop-blur-md border border-white/[0.07] text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-wider text-white/45">
                                        {cameraMode === 'back' ? 'REAR' : 'FRONT'} • {cameraQuality}P
                                    </div>
                                )}
                            </div>

                            {/* Bottom-Left Subtle Quality Watermark */}
                            {!isLiveStreaming && !isRecording && (
                                <div className="absolute bottom-3 left-3.5 z-10 hidden sm:flex items-center gap-1.5 text-[9px] font-mono text-white/30 tracking-wider uppercase">
                                    <span className="w-1.5 h-1.5 rounded-full bg-orange-400/50" />
                                    <span>Optical Link Standby</span>
                                </div>
                            )}

                            {/* Viewport Main State */}
                            {isLiveStreaming ? (
                                <>
                                    {!isFrameReady && (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-[#06080d]/95">
                                            <div className="relative flex items-center justify-center">
                                                <SpynoxSpinner size="lg" tone="orange" />
                                                <div className="clay-icon-pod absolute w-9 h-9 rounded-full flex items-center justify-center">
                                                    <Radio className="w-4 h-4 text-orange-400 animate-pulse" />
                                                </div>
                                            </div>
                                            <span className="text-[10px] sm:text-[11px] font-mono font-black text-orange-400 mt-3 tracking-widest uppercase animate-pulse">
                                                Connecting Live Feed...
                                            </span>
                                            <span className="text-[9px] font-mono text-white/35 mt-0.5">
                                                Synchronizing sensor frames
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
                                <div className="absolute inset-0 flex items-center justify-center bg-red-500/[0.05] z-10 px-4">
                                    <div className="flex flex-col items-center gap-3.5 w-full max-w-[240px]">
                                        <div className="relative">
                                            <div className="absolute inset-[-10px] rounded-full border border-red-500/30 animate-ping pointer-events-none" />
                                            <div className="clay-icon-pod w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center border-red-500/45 shadow-[0_0_28px_rgba(239,68,68,0.35)]">
                                                <Square className="w-5 h-5 sm:w-6 sm:h-6 text-red-400 fill-red-400/20 animate-pulse" />
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-center gap-1">
                                            <span className="text-red-400 font-mono font-black tracking-widest uppercase text-[10px] sm:text-xs">
                                                Recording Video
                                            </span>
                                            <div className="clay-coords-badge px-3.5 py-1 rounded-xl text-white font-mono text-sm sm:text-base font-black tabular-nums">
                                                {recordingProgress.current}s <span className="text-white/40 text-xs">/ {recordingProgress.total}s</span>
                                            </div>
                                        </div>
                                        <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/10">
                                            <div
                                                className="h-full bg-gradient-to-r from-red-500 via-orange-500 to-amber-400 transition-all duration-700"
                                                style={{ width: `${recPct}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-2.5 relative z-10">
                                    {/* Concentric Aperture Ring */}
                                    <div className="relative flex items-center justify-center">
                                        <div className="absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full border border-orange-500/10 pointer-events-none" />
                                        <div className="clay-icon-pod w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-2xl sm:rounded-3xl flex items-center justify-center shadow-[0_8px_28px_rgba(0,0,0,0.5)]">
                                            <Camera className="w-7 h-7 sm:w-8 sm:h-8 text-orange-400/65" strokeWidth={1.7} />
                                        </div>
                                    </div>
                                    <span className="text-[10px] sm:text-xs font-mono font-bold tracking-widest uppercase text-white/35">
                                        Camera Sensor Idle
                                    </span>
                                </div>
                            )}

                            {/* Top-Right Fullscreen Button */}
                            <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20">
                                <button
                                    type="button"
                                    onClick={() => setIsCameraFullscreen(!isCameraFullscreen)}
                                    className="clay-button-sm w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-white/80 hover:text-white transition-all cursor-pointer"
                                    title={isCameraFullscreen ? "Exit Fullscreen" : "Fullscreen Monitor"}
                                >
                                    {isCameraFullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* ── Compact Tactile Clay Shutter Deck (Left: Photo | Center: LIVE | Right: REC) ── */}
                    <div className="clay-card px-4 py-3 sm:py-4 flex items-center justify-center gap-5 sm:gap-10 relative z-10">
                        {/* Photo Capture Button (Left) */}
                        <button
                            type="button"
                            onClick={onCapturePhoto}
                            disabled={isCapturingPhoto}
                            className={`clay-capsule w-[60px] h-[60px] sm:w-[70px] sm:h-[70px] rounded-2xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer active:scale-95 ${
                                isCapturingPhoto
                                    ? 'border-orange-500/50 text-orange-300 opacity-85'
                                    : 'text-white/65 hover:text-white'
                            }`}
                            title="Capture Remote Photo"
                        >
                            {isCapturingPhoto ? (
                                <RefreshCw className="animate-spin text-orange-400 w-4 h-4 sm:w-5 sm:h-5" />
                            ) : (
                                <Camera className="w-4 h-4 sm:w-5 sm:h-5 text-orange-400" />
                            )}
                            <span className="text-[9px] font-black uppercase font-mono tracking-wider">
                                {isCapturingPhoto ? 'Saving' : 'Pic'}
                            </span>
                        </button>

                        {/* Master 3D LIVE Stream Trigger (Center) */}
                        <button
                            type="button"
                            onClick={onToggleLiveStream}
                            className={`clay-target-pin w-[76px] h-[76px] sm:w-[88px] sm:h-[88px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer hover:scale-105 active:scale-95 ${
                                isLiveStreaming
                                    ? 'ring-2 ring-emerald-400/70 shadow-[0_0_32px_rgba(16,185,129,0.55)]'
                                    : 'shadow-[0_10px_28px_rgba(249,115,22,0.5)]'
                            }`}
                            title={isLiveStreaming ? "Stop Live Stream" : "Start Live Video Stream"}
                        >
                            <div className="w-[56px] h-[56px] sm:w-[66px] sm:h-[66px] rounded-full border-[3px] border-white/40 flex flex-col items-center justify-center shadow-inner">
                                <Video className={`w-5 h-5 sm:w-6 sm:h-6 text-white drop-shadow-md ${isLiveStreaming ? 'animate-pulse' : ''}`} />
                                <span className="text-[8px] sm:text-[9px] font-black uppercase font-mono tracking-widest text-white leading-none mt-0.5">
                                    {isLiveStreaming ? 'Stop' : 'Live'}
                                </span>
                            </div>
                        </button>

                        {/* Video Record Button (Right) */}
                        <button
                            type="button"
                            onClick={onToggleRecording}
                            className={`clay-capsule w-[60px] h-[60px] sm:w-[70px] sm:h-[70px] rounded-2xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer active:scale-95 ${
                                isRecording
                                    ? 'border-red-500/50 text-red-300 shadow-[0_0_22px_rgba(239,68,68,0.3)] bg-red-500/10'
                                    : 'text-white/65 hover:text-white'
                            }`}
                            title="Record Video Clip"
                        >
                            <span className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-red-500 ${
                                isRecording ? 'animate-ping' : 'shadow-[0_0_10px_#ef4444]'
                            }`} />
                            <span className="text-[9px] font-black uppercase font-mono tracking-wider">
                                {isRecording ? 'Stop' : 'REC'}
                            </span>
                        </button>
                    </div>

                    {/* ── Compact Quality & Duration Settings Bar ── */}
                    {!isCameraFullscreen && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                            {/* Stream Quality */}
                            <div className="clay-card p-2.5 sm:p-3 flex flex-col gap-1.5">
                                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white/40 flex items-center gap-1.5 px-0.5">
                                    <Sliders className="w-3 h-3 text-orange-400" /> Stream Quality
                                </span>
                                <div className="grid grid-cols-5 gap-1 bg-[#0a0c10] p-1 rounded-xl border border-white/[0.06] shadow-inner">
                                    {qualityOptions.map((opt) => (
                                        <button
                                            key={opt.val}
                                            type="button"
                                            onClick={() => setCameraQuality(opt.val)}
                                            className={`py-1.5 px-0.5 text-[10px] sm:text-[11px] font-mono font-bold rounded-lg transition-all text-center cursor-pointer ${
                                                cameraQuality === opt.val
                                                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-[0_2px_10px_rgba(249,115,22,0.45)] font-black'
                                                    : 'text-white/40 hover:text-white/80 hover:bg-white/[0.05]'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Video Duration */}
                            <div className="clay-card p-2.5 sm:p-3 flex flex-col gap-1.5">
                                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-white/40 flex items-center gap-1.5 px-0.5">
                                    <Clock className="w-3 h-3 text-red-400" /> Clip Duration
                                </span>
                                <div className="grid grid-cols-4 gap-1 bg-[#0a0c10] p-1 rounded-xl border border-white/[0.06] shadow-inner">
                                    {durationOptions.map((opt) => (
                                        <button
                                            key={opt.val}
                                            type="button"
                                            onClick={() => setRecordingDuration(opt.val)}
                                            className={`py-1.5 px-1 text-[10px] sm:text-[11px] font-mono font-bold rounded-lg transition-all text-center cursor-pointer ${
                                                recordingDuration === opt.val
                                                    ? 'bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-[0_2px_10px_rgba(239,68,68,0.45)] font-black'
                                                    : 'text-white/40 hover:text-white/80 hover:bg-white/[0.05]'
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

                {/* Right: Recent Captures Clay Reel */}
                {!isCameraFullscreen && (
                    <div className="lg:col-span-4 clay-card p-3 sm:p-4 flex flex-col h-[390px] sm:h-[460px] lg:h-[580px] relative z-10">
                        <div className="flex items-center justify-between mb-3 border-b border-white/[0.06] pb-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="clay-icon-pod w-8 h-8 rounded-xl flex items-center justify-center shrink-0">
                                    <ImageIcon className="w-4 h-4 text-orange-400" />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-black text-xs uppercase tracking-wider text-white flex items-center gap-1.5">
                                        <span>Captures</span>
                                        <span className="px-1.5 py-0.5 rounded-md bg-orange-500/15 border border-orange-500/25 text-orange-300 text-[9px] font-mono">
                                            {capturedMedia.length}
                                        </span>
                                    </h3>
                                    <p className="text-[10px] text-white/35 font-mono truncate">Recent media reel</p>
                                </div>
                            </div>

                            {capturedMedia.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsCameraSelectMode(!isCameraSelectMode);
                                        setCameraSelectedItems(new Set());
                                    }}
                                    className={`clay-button-sm px-2.5 py-1.5 text-[10px] font-bold rounded-xl transition-all cursor-pointer shrink-0 ${
                                        isCameraSelectMode ? 'border-orange-500 text-orange-300' : 'text-white/70'
                                    }`}
                                >
                                    {isCameraSelectMode ? 'Cancel' : 'Select'}
                                </button>
                            )}
                        </div>

                        {/* Multi-Select Action Bar */}
                        {isCameraSelectMode && cameraSelectedItems.size > 0 && (
                            <div className="clay-coords-badge p-2 rounded-xl mb-2.5 flex items-center justify-between animate-in fade-in">
                                <span className="text-[11px] font-black text-orange-300 font-mono pl-1">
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
                                        className="clay-button-sm p-1.5 rounded-lg text-white transition-all cursor-pointer"
                                        title="Download Selected"
                                    >
                                        <Download size={13} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDeleteConfirmation({ isOpen: true, ids: Array.from(cameraSelectedItems) });
                                        }}
                                        className="clay-card-error p-1.5 rounded-lg text-red-400 hover:text-red-300 transition-all cursor-pointer"
                                        title="Delete Selected"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Captures Grid (2-col mobile, 3-col tablet, 2-col desktop sidebar) */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar pr-0.5">
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
                                {capturedMedia.slice(0, 12).map((img: any, idx: number) => (
                                    <div
                                        key={img.id}
                                        className={`clay-capsule flex flex-col overflow-hidden rounded-xl transition-all ${
                                            isCameraSelectMode && cameraSelectedItems.has(img.id)
                                                ? 'border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.4)] scale-95'
                                                : 'hover:border-orange-500/30'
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
                                                <div className="w-full h-full flex flex-col items-center justify-center bg-black/60">
                                                    <RefreshCw className="w-4 h-4 animate-spin text-orange-400 mb-1" />
                                                    <span className="text-[8px] text-orange-300 font-bold uppercase tracking-widest">
                                                        {img.resource_type === 'video' ? 'Uploading' : 'Saving'}
                                                    </span>
                                                </div>
                                            ) : img.resource_type === 'video' ? (
                                                <div className="w-full h-full bg-gradient-to-br from-orange-950/35 via-[#0a0c10] to-black flex flex-col items-center justify-center p-2 text-center">
                                                    <div className="clay-icon-pod w-9 h-9 rounded-full flex items-center justify-center text-orange-400 group-hover:scale-110 transition-transform mb-1">
                                                        <Play size={14} className="fill-orange-400 ml-0.5" />
                                                    </div>
                                                    <span className="text-[8px] font-mono text-orange-300/80 uppercase tracking-widest">Video</span>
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
                                                <div className="absolute top-1.5 right-1.5">
                                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                                                        cameraSelectedItems.has(img.id) ? 'bg-orange-500 border-orange-500' : 'bg-black/60 border-white/40'
                                                    }`}>
                                                        {cameraSelectedItems.has(img.id) && <CheckSquare size={10} className="text-white" />}
                                                    </div>
                                                </div>
                                            )}

                                            {img.resource_type === 'video' && (
                                                <div className="absolute top-1.5 left-1.5 bg-black/70 backdrop-blur-sm border border-white/10 rounded-md px-1.5 py-0.5 pointer-events-none flex items-center gap-1">
                                                    <Video size={8} className="text-orange-400" />
                                                    <span className="text-[7px] font-mono font-bold text-white/80 uppercase">MP4</span>
                                                </div>
                                            )}
                                        </div>

                                        {!isCameraSelectMode && (
                                            <div className="flex w-full p-1 gap-1 bg-black/45 border-t border-white/[0.05] mt-auto">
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
                                                    className="flex-1 py-1 flex justify-center items-center bg-white/[0.05] hover:bg-white/[0.14] text-white/70 hover:text-white rounded-md transition-colors cursor-pointer"
                                                    title="Download"
                                                >
                                                    <Download size={11} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setDeleteConfirmation({ isOpen: true, ids: [img.id] });
                                                    }}
                                                    className="flex-1 py-1 flex justify-center items-center bg-red-500/10 hover:bg-red-500/25 text-red-400 hover:text-red-300 rounded-md transition-colors cursor-pointer"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={11} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {capturedMedia.length === 0 && (
                                <div className="w-full flex flex-col items-center justify-center text-white/30 text-center gap-2.5 p-6 min-h-[210px] rounded-2xl border border-white/[0.06] border-dashed bg-black/20">
                                    <div className="clay-icon-pod w-12 h-12 rounded-2xl flex items-center justify-center">
                                        <Camera size={22} strokeWidth={1.6} className="text-orange-400/50" />
                                    </div>
                                    <p className="text-[11px] font-mono font-medium text-white/40">
                                        {!selectedDeviceId ? 'Select a device.' : 'No captures yet.'}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <FeatureGuideModal
                guide={cameraGuide.guide}
                isOpen={cameraGuide.isOpen}
                onClose={cameraGuide.closeGuide}
            />
        </div>
    );
}
